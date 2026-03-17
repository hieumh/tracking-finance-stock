---
name: ui-system
description: Describe what this skill does and when to use it. Include keywords that help agents identify relevant tasks.
---

## When to use

When building UI components.

## Objective

Maintain consistent design system usage.

## Rules

- Prefer shadcn/ui components.
- Do not create custom button if shadcn has one.
- Use variant pattern.
- Use Tailwind utility classes.
- No inline styles.
- Ensure keyboard accessibility.
- Use lucide-react for icons.

## Anti-patterns

- Custom duplicated UI component.
- Hardcoded color values.
- div acting as button.
