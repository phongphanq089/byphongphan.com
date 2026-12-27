# ENGINEERING.md

Technical and architectural conventions for **byphongphan.com**. Pair with [AGENTS.md](../AGENTS.md) and [DESIGN.md](DESIGN.md).

## 1. Architecture & Layer Ownership

Place code in the layer that owns it:

| Directory       | Responsibility                                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`      | Root providers, global setup, app-level error boundaries                                                                           |
| `src/routes/`   | Thin TanStack Router routes: route definitions, loaders, meta, composition                                                         |
| `src/features/` | Public-facing features (`home`, `blog`, `component-ui`, `blocks`, ...)                                                             |
| `src/admin/`    | Admin CMS: shared admin UI (`components/`), Lexical editor (`editor/`), CMS features (`features/auth`, `features/categories`, ...) |
| `src/registry/` | Source files for the shadcn-compatible component & block registry                                                                  |
| `src/shared/`   | Domain-agnostic primitives (`ui/`), hooks, utilities, config, providers                                                            |
| `src/content/`  | MDX articles, component docs, and static editorial data                                                                            |
| `src/server/`   | Server-side functions, handlers, and backend logic                                                                                 |
| `src/db/`       | Drizzle schema, connection, and database helpers                                                                                   |
| `src/styles/`   | Global CSS, theme tokens, and editorial styles                                                                                     |

Dependency rules:

- Higher layers (`routes`, `features`, `admin`) compose lower layers (`shared`).
- `src/shared/` must remain domain-agnostic — do not import from `features/`, `admin/`, or `routes/`.
- Keep route files thin: compose feature/admin views instead of placing large UI implementations or business logic directly inside `src/routes/`.
- Keep `src/registry/` self-contained so `pnpm build:registry` builds cleanly to `public/r/`.

## 2. TypeScript

- Strict compliance with the repo's `tsconfig*.json` — zero unresolved type errors.
- Avoid `any` and `as any`; use `unknown` for untrusted external data and narrow safely.
- Use inference for simple local values; define explicit types/interfaces for props, API/DB contracts, and shared helpers.
- Do not use `React.FC` or `React.FunctionComponent`. Use named functions with explicit props:

```tsx
type ExampleProps = {
  title: string
}

export function Example({ title }: ExampleProps) {
  return <div>{title}</div>
}
```

- Use standard utility types (`Pick`, `Omit`, `Partial`, `Record`, `NonNullable`) over complex custom generics.
- Verify path aliases against the actual `tsconfig.json` before importing.

## 3. React Performance & State

- Prefer the smallest state scope: local component state → feature context/state → shared state.
- **No derived state in `useEffect`:** Compute derived values during render (or `useMemo` only when genuinely expensive). Never mirror props into state.
- Never trigger state updates inside `useEffect` that risk infinite loops. Keep dependency arrays accurate and complete.
- Hoist static arrays, constants, and schemas outside component bodies when they do not depend on props or state.
- Use `useCallback` / `useMemo` only where reference stability or computation cost actually matters — do not memoize mechanically.
- **SSR-safe initial geometry for JS-animated components:** For dials, wheels, carousels, or pooled ticks that animate `transform`/`opacity` via `requestAnimationFrame` on DOM refs, share one pure layout helper between SSR render and the runtime updater. Compute the initial `style` once (for compound lists, read child order/values via `React.Children` into a small SSR context) and freeze it in a `useRef` so React's shallow style diff never resets live rAF transforms on re-render. Keep `useEffect` dependency arrays synced with every visual prop that alters layout geometry.

## 4. Data Fetching, Server State & Database

- **TanStack Query** owns server state (fetching, caching, invalidation, loading/error flags). Do not duplicate query responses into local React state. Use `select` when deriving a stable slice helps.
- **Drizzle ORM** (`src/db/`, `drizzle/`) owns the Postgres schema and migrations. Generate migrations with `pnpm db:generate`; do not edit generated migration history manually.
- Keep data-access functions close to `src/server/` or the owning feature/admin module.
- Model real contracts cleanly — when replacing mock data (`mock-data.ts`) with live queries, audit types and nullability (`null` / `undefined`) end-to-end.

## 5. Forms & Validation

- Use **Zod** with **React Hook Form** (`@hookform/resolvers/zod`) where forms already follow this pattern.
- Colocate validation schemas with the owning feature (e.g., `*.validate.ts` in `src/admin/features/`).
- Validate untrusted boundaries: form inputs, route/search params, server-function payloads, and external API data.
- Avoid duplicating competing schemas for the same contract.
- Client-side validation improves UX; server-side validation remains authoritative.

## 6. UI States & Error Handling

- Every async view should handle `loading`, `success`, `empty`, and `error` states.
- An empty result is not an error — reuse existing `AdminEmptyState` / `AdminErrorState` (in `src/admin/components/`) or existing shared states.
- Do not silently swallow errors with bare `catch { return null }` unless intentionally ignoring a non-critical failure.

## 7. Generated Files

Do not manually edit generated artifacts:

- `public/r/` — generated by `pnpm build:registry` from `src/registry/`
- `routeTree.gen.ts` — generated by `@tanstack/router-plugin`

Edit the source files and re-run the generator/build when needed.

## 8. Testing & Security

- **Tests (Vitest):** Focus on meaningful behavior, utilities, validation schemas, and high-risk interactions — not implementation details.
- **Security:** Never expose API keys, tokens, session secrets, or database credentials in client bundles. Never rely on client-side checks for authorization.
- **Comments & Naming:** Write all code, comments, types, filenames, and commit messages in English. Comments should explain **why**, not restate **what**.
