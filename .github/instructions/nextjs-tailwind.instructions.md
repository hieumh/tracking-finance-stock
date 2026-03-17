---
## applyTo: "**/*.ts,**/*.tsx,**/*.json"

name: Frontend Coding Style
description: Guidelines for writing consistent and maintainable frontend code in the project using Next.js and React.
---

# Frontend Coding Style

This document outlines the coding style and conventions for the frontend codebase of the project, which uses Next.js (App Router) with React and TypeScript.

## General Guidelines

- **Framework**: Next.js (App Router).
- **Language**: TypeScript is required.
- **File Naming**: Use kebab-case for file names (e.g., my-component.tsx).
- **Next.js Special Files**: Follow conventions such as page.tsx, layout.tsx, loading.tsx, error.tsx.
- **Indentation**: Use 2 spaces for indentation.
- **Line Length**: Limit lines to 80 characters for better readability.
- **Comments**: Use comments to explain complex logic or important decisions. Use JSDoc for function documentation.
- **Imports**: Group imports logically:
  - External libraries first
  - Internal modules/components next
  - Styles last

- **Export**:
  - Use named exports for components, hooks, and utilities.
  - Use default export only when required by Next.js (e.g., page.tsx, layout.tsx).

- Always use ARROW FUNCTIONS for callbacks, event handlers, components, and utility functions.
- **Error Handling**: Use try-catch blocks for asynchronous operations and handle errors gracefully. Use error boundaries (error.tsx) when appropriate.

## Components

- Use functional components only.
- Keep components small and focused on a single responsibility.
- Define prop types using interfaces with the `I` prefix.
- Destructure props directly in the function parameters.
- Avoid complex inline logic inside JSX.
- Define shared types inside the `types/` folder, not inside component files.

## State Management

- Use React hooks:
  - useState for local state
  - useReducer for complex state
  - useContext for shared state

- Avoid global variables for state management.
- For larger state management needs, prefer Zustand. Use Redux Toolkit only if necessary.
- Create stores inside a dedicated `stores/` directory.

## Data Fetching

- Prefer Server Components for data fetching when possible.
- Use fetch() in Server Components.
- Use Server Actions where applicable.
- For client-side fetching:
  - Use useEffect
  - Prefer TanStack Query for caching and synchronization

- Do not fetch data directly inside render without memoization.

## Internationalization

- Use next-intl or next-i18next for translations.
- Store translation files in src/lib/i18n/.
- Use a consistent key naming convention (e.g., page.title, button.submit).

## Accessibility

- Ensure all interactive elements are accessible via keyboard.
- Use semantic HTML elements where possible (e.g., <button>, <nav>, <header>, <main>).
- Use ARIA attributes when necessary to enhance accessibility.
- Do not use div as a button.

## Styling

- Use TailwindCSS as the primary styling solution.
- Avoid inline styles unless absolutely necessary.
- Avoid global CSS unless required.
- Use utility helpers such as clsx or cn() for conditional classes.

## Naming Type

- Use PascalCase for component names (e.g., MyComponent).
- Use camelCase for variables and functions (e.g., handleClick, fetchData).
- Use UPPER_SNAKE_CASE for constants (e.g., API_BASE_URL).
- Use I prefix for interfaces (e.g., IUser, IProduct).
- Use T prefix for types (e.g., TUser, TProduct).
- Use plural names for collections (e.g., users, products).
- Use singular names for single items (e.g., user, product).
- Use E prefix for enums (e.g., EUserRole, EProductStatus).

## Using shadcn/ui

- Priority using shadcn/ui components for UI implementation.
- Install shadcn/ui components from the registry before use.
- Keep UI consistent with the existing theme configuration.
- Ensure lint and type-check pass before committing.

## Using Lucide icon

- Install lucide-react package from npm.
- Import icons from lucide-react and use them in React components.

Example:

import { IconName } from 'lucide-react';

export const ExampleIcon = () => {
return <IconName className="icon-class" />;
};

## Performance

- Use React.memo when necessary.
- Use useCallback and useMemo appropriately.
- Avoid unnecessary re-renders.
- Use dynamic import for heavy components.
- Use next/image for optimized images.

## Fixing issues

- Continue fixing issues until all issues are resolved.
- Do not leave unresolved TODO comments.
- Ensure no ESLint errors and no TypeScript errors before merging.

## Other rules

- Do not create example files in the project.
- Keep the codebase clean and minimal.
- Do not introduce unused dependencies.
