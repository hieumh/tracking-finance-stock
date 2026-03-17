---
name: performance
description: Describe what this skill does and when to use it. Include keywords that help agents identify relevant tasks.
---

## When to use

When optimizing or reviewing React components.

## Objective

Prevent unnecessary re-renders and improve performance.

## Rules

- Use React.memo for pure components.
- Use useMemo for expensive computation.
- Use useCallback for stable function references.
- Avoid inline object/array in JSX.
- Use dynamic import for heavy components.
- Use next/image instead of img.
- Avoid unnecessary state duplication.

## Anti-patterns

- Inline object like: style={{ margin: 10 }}
- Creating new array/map inside JSX
- Un-memoized expensive computation
