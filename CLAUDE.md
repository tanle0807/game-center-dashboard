# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Commands

**Development:**
- `npm run dev` — Start Vite dev server (HMR enabled, http://localhost:5173)
- `npm run build` — Production build (outputs to `/dist`)
- `npm run preview` — Preview production build locally
- `npm run lint` — Run ESLint on src/ with TypeScript support

**Environment:**
- Copy `.env.example` to `.env.local` and configure `VITE_API_URL` for your API backend

## Architecture

### Tech Stack
- **Framework:** React 18 + TypeScript
- **Build:** Vite 5
- **Routing:** React Router v6 (BrowserRouter in App.tsx)
- **Data Fetching:** React Query (TanStack Query v5) + Axios
- **Styling:** TailwindCSS 3 + PostCSS
- **Auth:** JWT token stored in localStorage, auto-injected via Axios interceptor

### Project Structure

```
src/
  api/
    axios.ts          — Axios instance with request/response interceptors
  components/
    *.tsx             — Reusable UI components (Button template included)
  pages/
    [module]/         — Feature modules (one folder per major page/feature)
  hooks/
    use*.ts           — Custom React Query & React hooks
  types/
    index.ts          — TypeScript DTO/interface definitions
  lib/
    utils.ts          — cn() utility for Tailwind class merging
  App.tsx            — Routes definition
  main.tsx           — React DOM render entry
  index.css          — Tailwind directives + global styles
```

### Key Patterns

**API Calls with React Query:**
```ts
// In hooks/
export function useUsers() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await axios.get('/users')
      return response.data.data  // API returns { success, data: T[], message }
    },
  })
  return { users: data, isLoading, error }
}

// In components/
const { users, isLoading } = useUsers()
```

**Axios Interceptor Behavior:**
- Request: Auto-injects `Authorization: Bearer ${token}` header from localStorage
- Response: On 401, clears token and redirects to `/login`

**Path Alias:**
- Use `@/` to import from `src/` (e.g., `@/types`, `@/api/axios`, `@/components/Button`)
- Configured in `vite.config.ts` and `tsconfig.json`

### New Feature Workflow

1. **Create page folder** in `src/pages/[feature-name]/`
2. **Define types** in `src/types/index.ts` (extend from API DTOs)
3. **Create API hooks** in `src/hooks/use[Feature].ts` using React Query
4. **Build components** in `src/components/` (shared) or `src/pages/[feature-name]/components/` (feature-scoped)
   - **Always check the component library first** — do not build custom components from scratch
   - Compose and extend library components (Button, Dialog, Select, etc.) rather than recreating them
   - Only create custom components when no library equivalent exists or when domain-specific logic is needed
5. **Add route** in `src/App.tsx` with React Router

### Component Library Rule

**Every UI build must use components from the library — never create custom HTML/CSS components from scratch.**

- Check `src/components/` and available shadcn/ui patterns first
- Compose library components (Button + Icon, Dialog + Form, etc.) for new UI
- If a component doesn't exist in the library, propose adding it via shadcn/ui rather than building custom
- Custom components should only contain business logic/domain knowledge, not basic UI primitives

### TypeScript Conventions

- All API responses follow `ApiResponse<T>` type: `{ success: boolean; data: T; message?: string }`
- Use `*.ts` for types/utilities, `*.tsx` for React components
- Components should accept `React.ReactNode` for children when composable

## Notes

- **Environment variables** are accessed via `import.meta.env.VITE_*` (Vite pattern, not `process.env`)
- **Token management:** JWT stored in `localStorage` with key `"token"` (set on login, removed on 401)
- **No CSS-in-JS:** Use TailwindCSS classes directly; Tailwind Merge is configured to handle class conflicts
- **Component Library:** shadcn/ui components can be added from their React + TypeScript templates if needed
- **Enpoint API:** Manage and use enpoints api in src/api folder