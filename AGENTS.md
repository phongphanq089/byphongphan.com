# AGENTS.md

Guidelines for AI coding agents working on **byphongphan.com** — a developer portfolio, shadcn-compatible UI component registry, editorial blog, and full-stack Admin CMS.

## Project Stack

- **Framework:** TanStack Start + TanStack Router + React 19
- **Language:** TypeScript (strict)
- **Package manager:** `pnpm`
- **Styling:** Tailwind CSS v4 + shadcn (`@base-ui/react`) + CSS variables in `src/styles/app.css`
- **Data & Server:** TanStack Query, Drizzle ORM, Neon Postgres (`@neondatabase/serverless`)
- **Editor & Content:** Lexical (`src/admin/editor/`), MDX (`src/content/`)
- **Validation:** Zod + React Hook Form (`@hookform/resolvers`)
- **Icons:** `lucide-react`, `@phosphor-icons/react`
- **Testing:** Vitest (`pnpm test`)
- **Deploy target:** Netlify (`@netlify/vite-plugin-tanstack-start`)

## Repository Structure

```text
src/
├── routes/      # Thin TanStack Router definitions, loaders, and route meta
├── features/    # Public site features (home, blog, component-ui, blocks, ...)
├── admin/       # Admin CMS (components, Lexical editor, features: auth, categories, ...)
├── registry/    # shadcn-compatible UI registry sources (built to public/r/)
├── shared/      # Domain-agnostic UI primitives, hooks, lib, config, providers
├── content/     # MDX, editorial content, and static site data
├── server/      # Server-side functions and handlers
├── db/          # Drizzle schema and database utilities
├── styles/      # Global CSS, theme tokens, and editorial themes
└── app/         # App-level providers and root setup
scripts/         # build-registry.ts, db-ping.ts, seed-admin.ts
drizzle/         # Generated DB migrations
public/r/        # Generated registry output (do not hand-edit)
docs/
├── DESIGN.md    # Design tokens, typography, canvas rules, responsive & a11y
└── ENGINEERING.md # Architecture, React/TS, state, DB/API, validation, security
```

## Documentation Routing

Read only what applies to the current task:

- **UI, styling, layout, responsive, accessibility:** read [docs/DESIGN.md](docs/DESIGN.md)
- **Architecture, React/TypeScript, data/API, forms, DB, testing, security:** read [docs/ENGINEERING.md](docs/ENGINEERING.md)

## Commands

Only run scripts that exist in `package.json`:

- `pnpm dev` — start Vite dev server (`:5731`)
- `pnpm type-check` — run `tsc -b --noEmit`
- `pnpm lint` — run ESLint
- `pnpm check` — run Prettier check
- `pnpm test` — run Vitest (`--passWithNoTests`)
- `pnpm build:registry` — regenerate `public/r/` from `src/registry/`
- `pnpm build` — build registry, type-check, and run `vite build`
- `pnpm db:generate` / `pnpm db:migrate` / `pnpm db:push` / `pnpm db:studio` — Drizzle workflows

## Core Rules

1. **Inspect before editing:** Check the target directory, nearby modules, and existing primitives/hooks/types before writing code. Do not invent files, APIs, or dependencies.
2. **Reuse before creating:** Prefer existing components in `src/shared/` (or `src/admin/components/` for Admin CMS), existing variants, and existing utilities over duplicating them.
3. **Minimal, scoped changes:** Edit only what the task requires. Preserve existing behavior and avoid unrelated refactors, renames, or new abstractions.
4. **Never edit generated output:** Modify source files in `src/registry/` or route files instead of hand-editing `public/r/` or `routeTree.gen.ts`.
5. **No secrets in client code:** Keep credentials, tokens, and DB URLs strictly server-side via environment variables.
6. **Language convention:** Write identifiers, comments, types, and commit messages in English. User-facing copy follows the product's language.
7. **Verify proportionally:** Run the smallest relevant checks (`pnpm type-check`, `pnpm lint`, `pnpm test`, or `pnpm build`) after changes.
8. **Consolidate simple UI demos:** In UI Studio, show all states, sizes, and triggers of compact components together in `src/registry/demos/components/<name>-demo.tsx`. Only register separate variations in `src/registry/variants/` for large, multi-part, or full-bleed UIs that cannot fit cleanly on one screen, and remove unused variant files.
9. **Use `overflow` intentionally:** Do not add `overflow-hidden` indiscriminately on layout wrappers, cards, or interactive containers — it can clip shadows, focus rings, resize handles, badges, and floating overlays. Only clip the specific inner element that needs scrolling or masking (and check whether libraries like `react-resizable-panels` inject inline `overflow: hidden`).
10. **SSR-safe initial layout for positioned/animated components:** Never rely solely on `useEffect` or `requestAnimationFrame` to lay out `position: absolute` items, ticks, or slides — before JS hydrates they will stack and overlap at the origin. Compute initial SSR styles during render using a shared pure geometry helper (for compound lists, derive ordered item keys/values from `children` via a lightweight SSR context) and freeze them in a `useRef` so React never overwrites rAF-driven DOM transforms on re-render. Also guard mobile drag viewports with `touch-none` (not `touch-pan-x`) when intercepting vertical gestures.
11. **Self-contained compound APIs (no wrapper-div glue):** Never require consumers to insert raw layout `<div>` wrappers (e.g., `<div className="flex items-center">`, `<div className="relative">`) or boilerplate classes (`min-w-0 flex-1`) between compound sub-components just to make standard layouts or overlay positioning work. Provide dedicated structural sub-components (`Header`, `Content`, `Viewport`, `Item`, etc.) that own their layout and positioning context, and merge redundant inner wrapper layers (such as an internal track `motion.div` inside `Viewport`, exposed via `trackClassName`/`trackStyle`) so consumer JSX stays flat, semantic, and continuous.
