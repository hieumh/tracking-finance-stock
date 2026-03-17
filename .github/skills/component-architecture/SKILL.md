---
name: component-architecture
description: Describe what this skill does and when to use it. Include keywords that help agents identify relevant tasks.
---

## When to use

When creating, refactoring, or reviewing React components.

## Objective

Ensure components are small, reusable, typed, and maintainable.

## Rules

- Use arrow function components only.
- Define props using `interface` with `I` prefix.
- Destructure props in function parameters.
- Keep component under 150 lines.
- Extract complex logic (>20 lines) into custom hooks.
- Avoid inline complex logic inside JSX.
- Avoid anonymous functions inside JSX unless trivial.
- Prefer composition over prop drilling.
- Do not define shared types inside component file.

## Anti-patterns

- Monolithic component
- `any` type in props
- Business logic inside JSX
- Nested ternary chains
