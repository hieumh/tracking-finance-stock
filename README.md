# Base Next.js App - Module-Based Architecture

A production-ready Next.js 16 (App Router) template with **module-based architecture** for scalable frontend applications.

## 🚀 Features

- ✅ **Module-Based Architecture** - Feature-first organization
- ✅ **Next.js 16 (App Router)** - Latest stable release
- ✅ **TypeScript** - Full type safety
- ✅ **Zustand** - Lightweight state management
- ✅ **Tailwind CSS** - Utility-first styling
- ✅ **Thin App Layer** - Routing only, zero business logic
- ✅ **SSR-Safe** - Server-side rendering compatible

## 📁 Project Structure

```
src/
├── app/              # Thin routing layer
├── modules/          # Feature modules (dashboard example included)
└── shared/           # Cross-module utilities
```

## 🏗️ Architecture Highlights

### Thin App Layer

```tsx
// app/page.tsx - Only imports and renders
import { DashboardContainer } from "@/modules/dashboard";

export default function Home() {
  return <DashboardContainer />;
}
```

### Complete Module Example

Each module is self-contained with:

- 🎨 Components (presentational)
- 🧠 Containers (smart/orchestration)
- 🪝 Hooks (abstraction layer)
- 🔌 Services (API calls)
- 💾 Stores (Zustand state)
- 📝 Types (TypeScript)
- 🛠️ Utils (helpers)

## 📚 Documentation

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Complete architecture guide
- **[MODULE_TEMPLATE.md](MODULE_TEMPLATE.md)** - Create new modules
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Quick lookup guide

## 🎯 Quick Start

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

Visit [http://localhost:3000](http://localhost:3000) to see the dashboard example.

## 🎓 Why This Architecture?

| Benefit           | Description                                  |
| ----------------- | -------------------------------------------- |
| **Scalable**      | Add features without modifying existing code |
| **Testable**      | Isolated modules, easy to mock & test        |
| **Team-Friendly** | Clear ownership, parallel development        |
| **Maintainable**  | Feature-based organization, easy navigation  |
| **Performant**    | Code-splitting at module level               |

## 🔧 Tech Stack

- [Next.js 16](https://nextjs.org/) - React framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Zustand](https://zustand-demo.pmnd.rs/) - State management
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [pnpm](https://pnpm.io/) - Package manager

## 📦 Creating a New Module

1. Copy the dashboard module structure
2. Follow the template in [MODULE_TEMPLATE.md](MODULE_TEMPLATE.md)
3. Export your container via `index.ts`
4. Import in `app/page.tsx`

```tsx
import { YourContainer } from "@/modules/your-module";
```

## 🎨 Example: Dashboard Module

The included dashboard module demonstrates:

- ✅ Zustand store with async actions
- ✅ Service layer for API calls
- ✅ Custom hooks for abstraction
- ✅ Smart containers + presentational components
- ✅ TypeScript interfaces
- ✅ Utility functions
- ✅ Public API via barrel export

## 🛠️ Path Aliases

```typescript
@/*           → src/*
@/modules/*   → src/modules/*
@/shared/*    → src/shared/*
@/app/*       → src/app/*
```

## 📖 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 📄 License

MIT

---

**Built with ❤️ using module-based architecture principles**

