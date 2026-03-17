---
name: typescript-strict
description: Describe what this skill does and when to use it. Include keywords that help agents identify relevant tasks.
---

## When to use

When writing or refactoring TypeScript code.

## Objective

Enforce strict typing and avoid unsafe patterns.

## Rules

- Do not use `any`.
- Prefer `unknown` over `any`.
- Explicit return type for exported functions.
- Extract shared types into `/types`.
- Use generics when reusable.
- Avoid excessive type assertion.
- Use enum with `E` prefix.

## Anti-patterns

- any
- as any
- Implicit return types
- Mixing type definitions with UI logic
