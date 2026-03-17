# instruction.md — PayPal Payments Controller (DDD + Go + CQRS)

This guide explains how to add a **PayPal payment controller** to a Go service following **DDD** boundaries and a **minimal CQRS** approach. It includes database design, command/query separation, endpoints, and reference snippets.

---

## 0) Scope & assumptions

- Tech: Go 1.22+, Postgres 14+, HTTP (chi/echo/gin), migrations (golang-migrate), DI (wire/fx optional).
- PayPal: Orders API (one‑time) + Refunds + Subscriptions + Webhooks. We treat webhooks as the **source of truth** for final state.
- DDD layers:

  - **interfaces/** (HTTP controllers, webhook endpoint)
  - **app/** (commands, queries, orchestrations)
  - **domain/** (aggregates, value objects, domain events)
  - **infra/** (repositories, PayPal client, webhook verification, outbox, DB)

- Non‑goals: full marketplace split‑payments, payouts, vaulting.

---

## 1) High‑level architecture

```
interfaces/http  ─┬─> app/commands ───> domain/* (aggregates, events)
                  │                    │
                  │                    └─> infra/repo (DB), infra/paypal (API)
                  │
                  └─> interfaces/webhook (PayPal) ──> app/handlers (idempotent) ──> domain + repo

Background workers: outbox dispatcher, reconciliation job
```

**Key patterns**

- **CQRS (lite)**: commands mutate write models; queries read denormalized projections.
- **Outbox**: persist domain/integration events with the write transaction; dispatch asynchronously.
- **Idempotency**: internal `idempotency_keys`, external `PayPal-Request-Id` for create/capture/refund.

---

## 2) Database organization (Postgres)

Use a normalized core with a few denormalized read models. Timestamps in UTC, snake_case, `uuid` for PK where helpful.

### 2.1 Core tables

**orders** — business order snapshot at purchase time (even if you also have a cart service)

```sql
CREATE TABLE orders (
  id                UUID PRIMARY KEY,
  user_id           UUID NOT NULL,
  currency          TEXT NOT NULL CHECK (char_length(currency)=3),
  amount_total      NUMERIC(18,2) NOT NULL,
  amount_items      NUMERIC(18,2) NOT NULL,
  amount_tax        NUMERIC(18,2) NOT NULL DEFAULT 0,
  amount_shipping   NUMERIC(18,2) NOT NULL DEFAULT 0,
  status            TEXT NOT NULL CHECK (status IN ('CREATED','APPROVED','CAPTURED','VOIDED','CANCELLED')),
  paypal_order_id   TEXT UNIQUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user ON orders(user_id);
```

**order_items** — immutable snapshot for reconciliation

```sql
CREATE TABLE order_items (
  id           BIGSERIAL PRIMARY KEY,
  order_id     UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sku          TEXT NOT NULL,
  name         TEXT NOT NULL,
  qty          INT  NOT NULL,
  unit_price   NUMERIC(18,2) NOT NULL,
  tax_amount   NUMERIC(18,2) NOT NULL DEFAULT 0
);
CREATE INDEX idx_order_items_order ON order_items(order_id);
```

**payments** — each capture/authorization is a row

```sql
CREATE TABLE payments (
  id                 UUID PRIMARY KEY,
  order_id           UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  kind               TEXT NOT NULL CHECK (kind IN ('AUTH','CAPTURE')),
  status             TEXT NOT NULL CHECK (status IN ('PENDING','COMPLETED','PARTIAL','DENIED','REFUNDED','VOIDED')),
  paypal_capture_id  TEXT UNIQUE,
  paypal_auth_id     TEXT UNIQUE,
  amount             NUMERIC(18,2) NOT NULL,
  fee_amount         NUMERIC(18,2),
  currency           TEXT NOT NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payments_order ON payments(order_id);
```

**refunds** — partial or full refunds tied to a capture

```sql
CREATE TABLE refunds (
  id                 UUID PRIMARY KEY,
  payment_id         UUID NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
  paypal_refund_id   TEXT UNIQUE,
  amount             NUMERIC(18,2) NOT NULL,
  currency           TEXT NOT NULL,
  status             TEXT NOT NULL CHECK (status IN ('PENDING','COMPLETED','DENIED')),
  reason             TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refunds_payment ON refunds(payment_id);
```

**subscriptions** — PayPal subscription linkage

```sql
CREATE TABLE subscriptions (
  id                 UUID PRIMARY KEY,
  user_id            UUID NOT NULL,
  product_code       TEXT NOT NULL,
  plan_code          TEXT NOT NULL,
  paypal_subscription_id TEXT UNIQUE NOT NULL,
  status             TEXT NOT NULL CHECK (status IN ('APPROVAL_PENDING','ACTIVE','SUSPENDED','CANCELLED','EXPIRED')),
  start_time         TIMESTAMPTZ,
  next_billing_time  TIMESTAMPTZ,
  last_payment_time  TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_subs_user ON subscriptions(user_id);
```

**subscription_events** — audit of webhook lifecycle

```sql
CREATE TABLE subscription_events (
  id            BIGSERIAL PRIMARY KEY,
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  event_type    TEXT NOT NULL,
  payload_hash  TEXT NOT NULL,
  occurred_at   TIMESTAMPTZ NOT NULL,
  processed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**webhook_deliveries** — idempotency for webhooks

```sql
CREATE TABLE webhook_deliveries (
  id            BIGSERIAL PRIMARY KEY,
  provider      TEXT NOT NULL,               -- 'paypal'
  delivery_id   TEXT NOT NULL UNIQUE,        -- PayPal transmission id
  event_type    TEXT NOT NULL,
  received_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  verified      BOOLEAN NOT NULL DEFAULT false
);
```

**idempotency_keys** — internal idempotency for our API

```sql
CREATE TABLE idempotency_keys (
  key           TEXT PRIMARY KEY,
  scope         TEXT NOT NULL,               -- e.g. 'capture', 'refund'
  resource_id   TEXT,                        -- order_id/payment_id
  response_body JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**outbox** — integration/domain events for async processing

```sql
CREATE TABLE outbox (
  id           BIGSERIAL PRIMARY KEY,
  topic        TEXT NOT NULL,                -- e.g. 'payment.captured'
  aggregate_id TEXT NOT NULL,
  payload      JSONB NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  dispatched_at TIMESTAMPTZ
);
CREATE INDEX idx_outbox_topic ON outbox(topic) WHERE dispatched_at IS NULL;
```

> Optional: **payers** (cache of payer_id/email), **audit_logs** per security policy.

### 2.2 Read models (CQRS – query side)

- **vw_payment_summary** (view/materialized view): join orders + payments + refunds to compute net amount & status.
- **vw_subscription_status**: flatten latest billing info & last event.

---

## 3) Minimal CQRS design

### 3.1 Commands (write side)

- `CreatePaypalOrder` (server computes amount → create draft `orders` + call PayPal orders.create)
- `CapturePaypalOrder`
- `RefundPaypalPayment`
- `ActivateSubscriptionFromWebhook` (idempotent)
- `UpdateSubscriptionStatusFromWebhook` (idempotent)

Each command handler:

1. validates invariants (currency/amount matches, order status transitions),
2. persists state (orders/payments/refunds),
3. appends outbox events (e.g., `PaymentCaptured`),
4. returns a thin DTO for the controller.

### 3.2 Queries (read side)

- `GetPaymentById`, `GetOrderById`, `GetSubscriptionById`
- `ListPaymentsByUser` with pagination
- `GetPaymentSummaryForOrder`

Keep query handlers side‑effect free; hit read models/views where practical.

---

## 4) HTTP endpoints (controller)

**Base path**: `/api/v1/payments/paypal`

- `POST /orders`

  - Body: `{ orderId? (uuid for idempotency), items[], currency }` (server calculates totals)
  - Returns: `{ orderId, paypalOrderId, approveLink }`

- `POST /orders/{orderId}/capture`

  - Body: `{ paypalOrderId }`
  - Returns: `{ paymentId, status, amount, currency }`

- `POST /refunds`

  - Body: `{ paymentId, amount }`
  - Returns: `{ refundId, status }`

- `POST /webhooks`

  - Raw JSON from PayPal; verify signature; upsert idempotently; 200 on success.

- Queries (optional):

  - `GET /orders/{orderId}`
  - `GET /payments/{paymentId}`
  - `GET /subscriptions/{subscriptionId}`

**Headers**

- Support `Idempotency-Key` on our endpoints → persist in `idempotency_keys`.
- Use `PayPal-Request-Id` when calling PayPal to dedupe upstream.

---

## 5) Controller flow (pseudo‑code)

```go
// POST /orders
func (h *Handler) CreateOrder(w http.ResponseWriter, r *http.Request) {
    // 1) Parse & validate
    // 2) Upsert idempotency key if provided
    // 3) app.Commands.CreatePaypalOrder.Handle(ctx, req)
    // 4) Return {orderId, paypalOrderId, approveLink}
}

// POST /orders/{orderId}/capture
func (h *Handler) CaptureOrder(w http.ResponseWriter, r *http.Request) {
    // 1) Verify path orderId, body.paypalOrderId
    // 2) app.Commands.CapturePaypalOrder.Handle(ctx, orderId, paypalOrderId)
    // 3) Return payment dto
}

// POST /refunds
func (h *Handler) Refund(w http.ResponseWriter, r *http.Request) {
    // 1) Validate amount
    // 2) app.Commands.RefundPaypalPayment.Handle(ctx, paymentId, amount)
}

// POST /webhooks
func (h *Handler) Webhook(w http.ResponseWriter, r *http.Request) {
    // 1) Read headers: transmission_id, timestamp, cert_url, auth_algo, transmission_sig, webhook_id
    // 2) Verify signature via infra/paypal.VerifyWebhook
    // 3) If delivery_id seen -> 200
    // 4) Switch event_type: PAYMENT.CAPTURE.COMPLETED, CHECKOUT.ORDER.APPROVED,
    //    BILLING.SUBSCRIPTION.ACTIVATED/UPDATED/SUSPENDED/CANCELLED, PAYMENT.SALE.REFUNDED, ...
    // 5) app.Commands.*FromWebhook (idempotent updates)
    // 6) Append outbox events when state changes
}
```

---

## 6) Domain model (DDD)

**Aggregates** (suggested)

- `PaymentAggregate` (root: payment id): transitions PENDING→COMPLETED/REFUNDED/DENIED; invariant: sum(refunds) ≤ amount.
- `OrderAggregate` (root: order id): holds totals & status; only certain transitions allowed.
- `SubscriptionAggregate` (root: subscription id): status machine; holds plan/product codes, billing times.

**Value Objects**: Money (amount, currency with arithmetic), Email, OrderItem.

**Domain Events** (persisted to outbox)

- `OrderCreated`, `PaymentCaptured`, `PaymentRefunded`, `SubscriptionActivated`, `SubscriptionCancelled`.

---

## 7) Go project layout

```
/internal
  /interfaces
    /http
      handler.go         // wiring endpoints → app layer
      dto.go             // request/response models
      middleware.go      // idempotency-key capture
    /webhook
      paypal.go
  /app
    /commands
      create_order.go
      capture_order.go
      refund_payment.go
      subscription_from_webhook.go
    /queries
      get_payment.go
      get_order.go
  /domain
    /order
      aggregate.go
      events.go
    /payment
      aggregate.go
      events.go
    /subscription
      aggregate.go
      events.go
    money.go
  /infra
    /repo
      orders_pg.go
      payments_pg.go
      subscriptions_pg.go
      idempotency_pg.go
      outbox_pg.go
    /paypal
      client.go          // REST calls, request-id support
      webhook_verify.go  // signature verification
    /db
      migrate/
```

---

## 8) Reference: command handler (capture) – sketch

```go
type CapturePaypalOrder struct {
    OrderID       uuid.UUID
    PaypalOrderID string
}

type CapturePaypalOrderHandler struct {
    orders   OrderRepo
    payments PaymentRepo
    paypal   PaypalClient
    outbox   OutboxRepo
}

func (h *CapturePaypalOrderHandler) Handle(ctx context.Context, cmd CapturePaypalOrder) (PaymentDTO, error) {
    ord, err := h.orders.Get(ctx, cmd.OrderID)
    if err != nil { return PaymentDTO{}, err }

    // Call PayPal capture with PayPal-Request-Id for idempotency upstream
    capRes, err := h.paypal.CaptureOrder(ctx, cmd.PaypalOrderID)
    if err != nil { return PaymentDTO{}, err }

    // Validate amounts/currency
    if capRes.Currency != ord.Currency || capRes.Amount != ord.AmountTotal { return PaymentDTO{}, ErrAmountMismatch }

    // Persist payment
    pmt := NewPaymentFromCapture(ord.ID, capRes) // domain factory ensures invariants
    if err := h.payments.Save(ctx, pmt); err != nil { return PaymentDTO{}, err }

    // Append outbox event
    evt := NewPaymentCaptured(ord.ID, pmt.ID, pmt.Amount)
    _ = h.outbox.Append(ctx, evt)

    return ToPaymentDTO(pmt), nil
}
```

---

## 9) Webhook verification & idempotency

- Verify signature (transmission id, timestamp, cert url, signature, webhook id).
- Insert `webhook_deliveries(delivery_id)` **before** processing; on conflict → return 200.
- Use **payload hash** to detect duplicates; store minimal payload for audit.
- Handlers are idempotent: upsert subscription/payment states; guard on unique `paypal_*_id`.

---

## 10) Reconciliation & jobs

- **Hourly** job: pull recent PayPal transactions; compare with `payments/refunds/subscriptions`.
- Mark `orders` stuck in `APPROVED` without `CAPTURE` after N minutes → alert.
- Retry undelivered outbox events with exponential backoff.

---

## 11) Observability

- **Logs**: correlation id = `Idempotency-Key` (client) + `PayPal-Request-Id` (upstream).
- **Metrics**: create/capture success rate, webhook verify failures, refund rate, lag from capture→webhook, churn.
- **Tracing**: spans for PayPal API calls and DB tx.

---

## 12) Testing strategy

- Unit test aggregates (transitions, invariants).
- Handler tests with in‑memory repos + mocked PayPal client.
- Webhook tests (signature verify + out‑of‑order events).
- Migration tests (spin up Postgres container) and repository tests.

---

## 13) Security & compliance notes

- Don’t store PAN or sensitive card data (PayPal hosted checkout handles it).
- Restrict secrets to server; rotate regularly.
- Validate all amounts server‑side; never trust client totals.
- Keep sandbox & live credentials, webhook IDs entirely separate.

---

## 14) Implementation checklist (TL;DR)

- [ ] Migrations for **orders, order_items, payments, refunds, subscriptions, subscription_events, webhook_deliveries, idempotency_keys, outbox**
- [ ] Controller routes wired to app commands/queries
- [ ] PayPal client with `PayPal-Request-Id` & retries
- [ ] Webhook endpoint: verify → idempotent handlers → outbox
- [ ] Minimal queries & read models (views)
- [ ] Background jobs: outbox dispatcher + reconciliation
- [ ] Metrics/logging/tracing

---

## 15) Example payload contracts (abridged)

**Create order – response**

```json
{
  "orderId": "2f3f…",
  "paypalOrderId": "5N12345…",
  "approveLink": "https://www.paypal.com/checkoutnow?token=…"
}
```

**Capture – response**

```json
{
  "paymentId": "b51a…",
  "status": "COMPLETED",
  "amount": "29.00",
  "currency": "USD"
}
```

---

> Use this doc as the backbone for your task board: create issues for migrations, repos, command handlers, controller wiring, webhook verification, outbox worker, and reconciliation job.
