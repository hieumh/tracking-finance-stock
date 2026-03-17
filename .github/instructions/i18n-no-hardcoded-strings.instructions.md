---
applyTo: "**/*.tsx,**/*.ts"
---

# i18n — No Hardcoded Strings

Never use hardcoded user-visible strings in React components or TypeScript service/utility files. All user-facing text must go through the translation function from your i18n library (e.g., `next-intl`, `next-i18next`, or `react-i18next`).

## Setup

Every React component that renders text must import and use the translation hook:

```tsx
import { useTranslations } from 'next-intl';
// or: import { useTranslation } from 'react-i18next';

export const MyComponent = () => {
  const t = useTranslations();
  // or: const { t } = useTranslation();
  
  return (
    <div>{t('common.welcome')}</div>
  );
};
```

For Server Components (Next.js):

```tsx
import { getTranslations } from 'next-intl/server';

export default async function Page() {
  const t = await getTranslations();
  
  return (
    <div>{t('common.welcome')}</div>
  );
}
```

## Rules

### 1. No hardcoded strings in JSX

❌ Bad:
```tsx
<Button>Cancel</Button>
<p>No data available</p>
<span>Back</span>
```

✅ Good:
```tsx
<Button>{t('common.cancel')}</Button>
<p>{t('common.noDataDescription')}</p>
<span>{t('common.back')}</span>
```

### 2. No hardcoded strings in toast/notification calls

❌ Bad:
```ts
toast.success('Class created!');
toast.error('Failed to load data');
toast.error(error instanceof Error ? error.message : 'Something went wrong');
```

✅ Good:
```ts
toast.success(t('teacher.classCreated'));
toast.error(t('teacher.failedToLoadData'));
toast.error(error instanceof Error ? error.message : t('teacher.failedToLoadData'));
```

### 3. No hardcoded strings in placeholders, labels, or aria attributes

❌ Bad:
```tsx
<Input placeholder="Enter class name" />
<label>Description</label>
```

✅ Good:
```tsx
<Input placeholder={t('teacher.classNamePlaceholder')} />
<label>{t('teacher.classDescription')}</label>
```

### 4. No hardcoded strings in `alt`, `title`, or `aria-label` attributes

❌ Bad:
```tsx
<img alt="User avatar" />
<button aria-label="Close dialog">...</button>
```

✅ Good:
```tsx
<img alt={t('common.userAvatar')} />
<button aria-label={t('common.closeDialog')}>...</button>
```

### 5. No hardcoded strings in metadata (Next.js)

❌ Bad:
```tsx
export const metadata = {
  title: 'Dashboard',
  description: 'View your dashboard',
};
```

✅ Good:
```tsx
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('metadata');
  
  return {
    title: t('dashboard.title'),
    description: t('dashboard.description'),
  };
}
```

## Translation Key Conventions

- Use dot-notation namespaced by feature/page: `teacher.createClass`, `dashboard.wordSets`, `common.cancel`
- Use camelCase for key names: `failedToLoadData`, `assignmentCreated`
- Add every new key to all language files at the same time (e.g., `en.json`, `vi.json`)
- Reuse existing `common.*` keys for generic actions (Back, Cancel, Save, Delete, Confirm, etc.) before creating new ones

## Common Keys Reference (reuse before creating new)

| Key | English value |
|-----|--------------|
| `common.back` | Back |
| `common.cancel` | Cancel |
| `common.save` | Save |
| `common.delete` | Delete |
| `common.confirm` | Confirm |
| `common.close` | Close |
| `common.edit` | Edit |
| `common.create` | Create |
| `common.update` | Update |
| `common.loading` | Loading... |
| `common.error` | Error |
| `common.success` | Success |

## File Structure

Store translation files in a dedicated i18n directory:

```
src/
├── i18n/
│   ├── en.json
│   ├── vi.json
│   └── config.ts
```

Or for next-intl:

```
messages/
├── en.json
├── vi.json
```

## Example Translation File

```json
{
  "common": {
    "back": "Back",
    "cancel": "Cancel",
    "save": "Save",
    "delete": "Delete",
    "confirm": "Confirm",
    "close": "Close",
    "userAvatar": "User avatar",
    "closeDialog": "Close dialog",
    "noDataDescription": "No data available"
  },
  "teacher": {
    "createClass": "Create Class",
    "classCreated": "Class created successfully!",
    "classNamePlaceholder": "Enter class name",
    "classDescription": "Description",
    "failedToLoadData": "Failed to load data"
  },
  "dashboard": {
    "title": "Dashboard",
    "welcome": "Welcome to your dashboard",
    "wordSets": "Word Sets"
  }
}
```

## Best Practices

1. **Never hardcode user-visible text** - Always use translation keys
2. **Think about context** - Use descriptive namespace prefixes
3. **Reuse common keys** - Check existing translations before creating new ones
4. **Keep translations synchronized** - Update all language files when adding new keys
5. **Use TypeScript** - Leverage type safety for translation keys when possible
6. **Test all languages** - Verify translations render correctly for all supported languages
| `common.saving` | Saving... |
| `common.noDataTitle` | No Data Available |
| `common.noDataDescription` | There's nothing to display at the moment. |

## When Adding New Keys

1. Identify the namespace (e.g., `teacher`, `dashboard`, `common`)
2. Add the English value to `src/lib/i18n/en.json`
3. Add the Vietnamese value to `src/lib/i18n/vi.json` immediately after
4. Use the key in the component

## Exceptions

The following are **not** subject to this rule:
- Developer-only strings like `console.error(...)`, `console.log(...)`
- Data values coming from the API (names, emails, dynamic content)
- Svelte internal attributes that are not user-visible (e.g., `class`, `id`, `type`)
