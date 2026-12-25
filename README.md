# Phong Phan — Portfolio, Blog, UI Registry & Admin CMS

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://ik.imagekit.io/htnacim0q/byphongphan.com/og-image.png" />
    <img alt="Phong Phan Portfolio Header Banner" src="https://ik.imagekit.io/htnacim0q/byphongphan.com/og-image.png" width="100%" />
  </picture>
</p>

Personal developer portfolio, editorial blog, **shadcn-compatible UI component registry**, and full-stack Admin CMS built with **TanStack Start**, **React 19**, **Tailwind CSS v4**, and **Drizzle ORM** on **Neon Postgres**.

Live site: [byphongphan.com](https://byphongphan.com)

## Stack

- **Framework:** TanStack Start + TanStack Router + React 19
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4 + shadcn (`@base-ui/react`) + CSS variables (`src/styles/app.css`)
- **Data & Database:** TanStack Query, Drizzle ORM, Neon Postgres (`@neondatabase/serverless`)
- **Content & Editor:** MDX (`src/content/`), Lexical (`src/admin/editor/`)
- **Validation:** Zod + React Hook Form (`@hookform/resolvers`)
- **Testing:** Vitest
- **Deploy:** Netlify (`@netlify/vite-plugin-tanstack-start`)

## Project Structure

```text
src/
├── routes/      # TanStack Router definitions, loaders, and route meta
├── features/    # Public features (home, blog, component-ui, blocks, ...)
├── admin/       # Admin CMS (components, Lexical editor, features: auth, categories, ...)
├── registry/    # shadcn-compatible UI registry sources (compiled to public/r/)
├── shared/      # Domain-agnostic UI primitives, hooks, lib, config, providers
├── content/     # MDX docs, editorial content, and static site data
├── server/      # Server-side functions and handlers
├── db/          # Drizzle schema and database utilities
├── styles/      # Global CSS, theme tokens, and editorial themes
└── app/         # App-level providers and root setup
scripts/         # build-registry.ts, db-ping.ts, seed-admin.ts
drizzle/         # Generated database migrations
public/r/        # Generated registry output (do not hand-edit)
docs/            # DESIGN.md and ENGINEERING.md
```

## Component Registry

Install components, hooks, and blocks from the registry using the `shadcn` CLI:

```bash
pnpm dlx shadcn@latest add https://byphongphan.com/r/line-nav.json
```

Or add the registry to `components.json`:

```json
{
  "registries": {
    "@byphongphan": "https://byphongphan.com/r/{name}.json"
  }
}
```

```bash
pnpm dlx shadcn@latest add @byphongphan/line-nav
```

## Local Setup

### Prerequisites

- Node.js `>= 22`
- `pnpm >= 10`

### Steps

```bash
git clone https://github.com/phongphanq089/byphongphan.com.git
cd byphongphan.com
pnpm install
cp .env.example .env
pnpm dev
```

App runs at `http://localhost:5731`.

## Scripts

```bash
pnpm dev              # Start Vite dev server (:5731)
pnpm type-check       # TypeScript check (tsc -b --noEmit)
pnpm lint             # ESLint
pnpm check            # Prettier check
pnpm test             # Vitest (--passWithNoTests)
pnpm build:registry   # Build public/r/ from src/registry/
pnpm build            # Build registry, type-check, and vite build
pnpm db:generate      # Generate Drizzle migrations
pnpm db:migrate       # Run Drizzle migrations
pnpm db:push          # Push schema to database
pnpm db:ping          # Check database connectivity
pnpm db:seed-admin    # Seed admin account
pnpm db:studio        # Open Drizzle Studio
```

## Documentation

- [AGENTS.md](./AGENTS.md) — AI coding agent index & core rules
- [docs/DESIGN.md](./docs/DESIGN.md) — Design tokens, typography, canvas rules, accessibility
- [docs/ENGINEERING.md](./docs/ENGINEERING.md) — Architecture, React/TS, state, DB/API, security

## License & Brand

- **Code & components:** [MIT License](./LICENSE.md)
- **Personal brand, name, photos & monogram:** see [TRADEMARK.md](./TRADEMARK.md)

## Contact

- Website: [byphongphan.com](https://byphongphan.com)
- GitHub: [@phongphanq089](https://github.com/phongphanq089)
- Email: [phongphanq089@gmail.com](mailto:phongphanq089@gmail.com)
