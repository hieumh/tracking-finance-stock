---
applyTo: "**/*.ts,**/*.tsx, **/*.json"
---

name: Frontend Coding Style
description: Guidelines for writing consistent and maintainable frontend code in the Next.js project.

---

# Frontend Coding Style

This document outlines the coding style and conventions for the frontend codebase, which uses Next.js (App Router) with React and TypeScript.

## General Guidelines

- **Framework**: Next.js (App Router)
- **Language**: TypeScript is required for all components and utilities.
- **File Naming**: Use kebab-case for file names (e.g., `my-component.tsx`).
- **Next.js Special Files**: Follow conventions such as `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`.
- **Indentation**: Use 2 spaces for indentation.
- **Line Length**: Limit lines to 80 characters for better readability.
- **Comments**: Use comments to explain complex logic or important decisions. Use JSDoc for function documentation.
- **Imports**: Group imports logically:
  - External libraries first
  - Internal modules/components next
  - Types
  - Styles last
- **Export**: 
  - Use named exports for components, hooks, and utilities.
  - Use default export only when required by Next.js (e.g., `page.tsx`, `layout.tsx`).
- Always use ARROW FUNCTIONS for callbacks, event handlers, components, and utility functions.
- **Error Handling**: Use try-catch blocks for asynchronous operations and handle errors gracefully. Use error boundaries (`error.tsx`) when appropriate.

## Components

- Use functional components only.
- Keep components small and focused on a single responsibility (under 150 lines).
- Define prop types using interfaces with the `I` prefix.
- Destructure props directly in the function parameters.
- Avoid complex inline logic inside JSX.
- Define shared types inside the `types/` folder, not inside component files.
- Extract logic if it exceeds 20–30 lines.

## Module Architecture

- Use feature-based folder structure in `src/modules/`.
- Each module should contain:
  - `components/` - Module-specific UI components
  - `containers/` - Smart components that connect to stores
  - `hooks/` - Custom hooks for the module
  - `services/` - API calls and business logic
  - `stores/` - Zustand stores for module state
  - `types/` - TypeScript interfaces and types
  - `utils/` - Utility functions
  - `index.ts` - Public API (only export what's needed)
- Avoid cross-module imports (use `src/shared/` for shared code).

## State Management

- Use React hooks:
  - `useState` for local component state
  - `useReducer` for complex local state
  - `useContext` for context-based state
- Use **Zustand** for module-scoped and global state management.
- Create stores inside a dedicated `stores/` directory.
- Avoid global variables for state management.
- For server state, prefer Server Components and fetch() when possible.

## Data Fetching

- Prefer Server Components for data fetching when possible.
- Use `fetch()` in Server Components.
- Use Server Actions where applicable.
- For client-side fetching:
  - Use `useEffect` for simple cases
  - Use Zustand stores for complex state management
  - Consider TanStack Query for advanced caching needs
- Do not fetch data directly inside render without memoization.

## Internationalization

- Use `next-intl` or `next-i18next` for translations.
- Store translation files in `src/lib/i18n/` or `src/i18n/`.
- Use a consistent key naming convention (e.g., `page.title`, `button.submit`).
- No hardcoded strings in components (see i18n instructions).

## Accessibility

- Ensure all interactive elements are accessible via keyboard.
- Use semantic HTML elements where possible (e.g., `<button>`, `<nav>`, `<header>`, `<main>`).
- Use ARIA attributes when necessary to enhance accessibility.
- Do not use `div` as a button - use proper `<button>` elements.

## Styling

- Use **Tailwind CSS** as the primary styling solution.
- Avoid inline styles unless absolutely necessary.
- Avoid global CSS unless required.
- Use utility helpers such as `clsx` or `cn()` for conditional classes.
- Keep consistent with the existing theme configuration.

## Naming Conventions

- Use **PascalCase** for component names (e.g., `MyComponent`).
- Use **camelCase** for variables and functions (e.g., `handleClick`, `fetchData`).
- Use **UPPER_SNAKE_CASE** for constants (e.g., `API_BASE_URL`).
- Use **I** prefix for interfaces (e.g., `IUser`, `IProduct`).
- Use **T** prefix for types (e.g., `TUser`, `TProduct`).
- Use **plural names** for collections (e.g., `users`, `products`).
- Use **singular names** for single items (e.g., `user`, `product`).
- Use **E** prefix for enums (e.g., `EUserRole`, `EProductStatus`).

## pnpm package manager

- **Installation**: Use `pnpm install` to manage dependencies.
- **Scripts**: Use `pnpm run <script>` or `pnpm <script>` to execute scripts defined in `package.json`.
- **Development**: Use `pnpm dev` for development mode, which supports hot module replacement.
- **Production**: Use `pnpm build` to create a production build of the application.
- **Linting**: Use `pnpm lint` to check code quality.
- **Testing**: Write tests in the same directory as the component being tested, using `.test.ts` or `.test.tsx` suffix.

## React / Next.js Specific Guidelines

- **Props**: Destructure props in function parameters for better readability.
- **State**: Use `useState`, `useReducer`, or Zustand stores for state management.
- **Effects**: Use `useEffect` for side effects. Keep dependencies array accurate.
- **Memoization**: Use `useMemo` for expensive computations, `useCallback` for stable function references.
- **Server Components**: Default to Server Components; use `'use client'` only when needed.
- **Client Components**: Mark with `'use client'` directive at the top of the file.
- **Layouts**: Use `layout.tsx` for shared UI across routes.
- **Loading States**: Use `loading.tsx` for loading UI.
- **Error Handling**: Use `error.tsx` for error boundaries.

## Using shadcn/ui

- **Priority**: Use `shadcn/ui` components for UI implementation.
- **Installation**: Install components from the registry before use: `pnpm dlx shadcn@latest add <component>`
- **Customization**: Customize components through Tailwind CSS classes.
- **Consistency**: Keep UI consistent with the existing theme configuration.

## Using Lucide Icons

- **Installation**: Already included via `shadcn/ui` or install separately: `pnpm add lucide-react`
- **Usage**: Import icons from `lucide-react` and use them in React components.
- **Example**:

  ```tsx
  import { IconName } from 'lucide-react';

  export const MyComponent = () => (
    <IconName className="w-4 h-4" />
  );
  ```

## Performance Optimization

- Use `React.memo` for pure components that re-render frequently.
- Use `useMemo` and `useCallback` when reference stability matters.
- Avoid premature optimization.
- Move data fetching to Server Components when possible.
- Use dynamic imports (`next/dynamic`) for heavy components.
- Use `next/image` instead of `<img>` tags.

## Fixing Issues

- Continue fixing issues until all errors and warnings are resolved.
- Ensure lint and type-check pass before committing.
- Run `pnpm lint` and fix all linting errors.
- Run `pnpm build` to ensure the project builds successfully.

## Other Rules

- Don't create example files in the project.
- No hardcoded user-visible strings (use i18n).
- Keep the `app/` folder thin - only routing and layouts.
- Put business logic in `modules/`.
