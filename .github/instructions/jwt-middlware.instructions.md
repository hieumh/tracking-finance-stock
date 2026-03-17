---
applyTo: "**/*.go"
---

# JWT Cookie Auth Middleware (Chi Router)

This document describes how to implement JWT-based authentication using cookies in the Chi Router framework.

## ✅ Steps

### 1. Create a custom middleware function

- Create a middleware that reads JWT from the request cookie.
- Function signature: `func(next http.Handler) http.Handler`.

---

### 2. Read the JWT from cookie

- Use `r.Cookie("access_token")` to extract the token from the cookie.
- Handle `http.ErrNoCookie` and return `401 Unauthorized` if missing.

---

### 3. Parse and validate the JWT

- Use `jwt.Parse(...)` from `github.com/golang-jwt/jwt/v5`.
- Validate signature and ensure token is not expired.
- Example:

  ```go
  jwt.Parse(tokenStr, func(token *jwt.Token) (interface{}, error) {
      return []byte(secret), nil
  })
  ```

---

### 4. Extract claims from the token

- Cast to `jwt.MapClaims`:

  ```go
  claims := token.Claims.(jwt.MapClaims)
  ```

---

### 5. Attach user data to request context

- Store the claims (or user info) in context:

  ```go
  ctx := context.WithValue(r.Context(), "user", claims)
  next.ServeHTTP(w, r.WithContext(ctx))
  ```

---

### 6. Register middleware

- Register globally with Chi:

  ```go
  r := chi.NewRouter()
  r.Use(JWTFromCookieMiddleware)
  ```

- Or for route groups:

  ```go
  r.Group(func(r chi.Router) {
      r.Use(JWTFromCookieMiddleware)
      r.Get("/api/protected", handler)
  })
  ```

---

### 7. Retrieve user data in handlers

- In handler:

  ```go
  claims := r.Context().Value("user").(jwt.MapClaims)
  userID := claims["user_id"]
  ```

---

### 8. Handle errors properly

- If token is invalid or missing, return:

  ```go
  w.WriteHeader(http.StatusUnauthorized)
  json.NewEncoder(w).Encode(map[string]string{"error": "unauthorized"})
  return
  ```

---

### 9. Security Notes for Production

- Set cookie with:

  - `HttpOnly = true`
  - `Secure = true` (in HTTPS)
  - `SameSite = Strict` or `Lax`

- Rotate tokens and handle refresh if needed.

---

## ✅ Example Use Case

```go
e := echo.New()

// Middleware
e.Use(JWTFromCookieMiddleware)

// Route
e.GET("/me", func(c echo.Context) error {
    claims := c.Get("user").(jwt.MapClaims)
    return c.JSON(200, map[string]interface{}{
        "user_id": claims["user_id"],
    })
})
```

---

## ✅ Resources

- Echo middleware docs: [https://echo.labstack.com/middleware/](https://echo.labstack.com/middleware/)
- golang-jwt: [https://github.com/golang-jwt/jwt](https://github.com/golang-jwt/jwt)
