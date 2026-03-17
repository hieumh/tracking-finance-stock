---
applyTo: "**"
---

# No Unsolicited Markdown File Creation or Modification

Never create or modify `.md` files as a side effect of completing a task unless the user explicitly approves first.

## Rules

- Do NOT create files like `SUMMARY.md`, `PLAN.md`, `CHANGES.md`, `IMPLEMENTATION_NOTES.md`, or any similar `.md` files to document work done.
- Do NOT create markdown files as output of planning steps, architectural decisions, or feature implementations unless specifically asked.
- Do NOT modify existing `.md` files (including `README.md`) unless the user explicitly requests it.
- If you think a markdown document would be helpful, **propose it and wait for explicit user approval** before creating or editing it.

## Exceptions (allowed without approval)

- Creating or editing `.md` files the user explicitly requested (e.g., "create a README", "update the summary", "write a plan").
- Creating `.instructions.md`, `.prompt.md`, `.agent.md`, or `SKILL.md` files under `.github/` as part of agent customization workflows.
