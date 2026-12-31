# DESIGN.md

Design system and UI rules for **byphongphan.com**. Visual philosophy is inspired by Vercel's restraint and precision — monochrome foundation, clear hierarchy, typography-first, real work as imagery — while preserving the site's own **PP Identity**.

Source of truth for tokens: [src/styles/app.css](../src/styles/app.css).

## 1. Priority Order

When design requirements compete, protect them in this order:

1. Preserve real content, facts, and functional behavior.
2. Preserve the host stack (Tailwind CSS v4, shadcn/`@base-ui/react`, existing tokens in `src/styles/app.css`).
3. Make the primary message, action, and evidence immediately clear.
4. Apply restraint: monochrome surfaces, sharp alignment, zero decorative filler.
5. Fit the canvas: adjust density and chrome for the specific page area (see Section 5).
6. Refine responsive behavior, focus states, and subtle motion.

## 2. Typography

Actual fonts loaded in `src/styles/app.css`:

- **Body / UI (`--font-base`):** `Mulish Variable` (via `@fontsource-variable/mulish`) with system sans fallback
- **Handwriting accent (`--font-handwriting`):** `Caveat Variable` (via `@fontsource-variable/caveat`) — use sparingly for personal signature/accent details
- **Editorial serif (`--font-serif`):** `Playfair Display`, Georgia, serif
- **System sans (`--font-sans`):** system UI stack (also bound to `--font-heading`)
- **Monospace:** default system mono for technical metadata, section labels, dates, code, and identifiers

Section typography tokens defined in `src/styles/app.css`:

| Token                       | Value                | Usage                                                    |
| --------------------------- | -------------------- | -------------------------------------------------------- |
| `--text-section-label`      | `0.625rem` (`10px`)  | Monospace eyebrow label (`tracking: 0.3em`)              |
| `--text-section-heading`    | `2rem` (`32px`)      | Main desktop `h2` (`leading: 1.25`, `tracking: -0.04em`) |
| `--text-section-heading-sm` | `1.5rem` (`24px`)    | Mobile `h2`                                              |
| `--text-section-count`      | `1.25rem` (`20px`)   | Count badge next to section heading                      |
| `--text-section-subtitle`   | `0.9375rem` (`15px`) | Short description below heading (`leading: 1.55`)        |

Typography rules:

- Use font weights `400` (body), `500` (labels / subtle emphasis), and `600` (strong emphasis).
- Prefer sentence case and negative tracking on large headings (`-0.04em` to `-0.06em` for display).
- Keep reading measure around 60–68 characters for prose.
- Do not shrink body text to compensate for poor layout.

## 3. Color System

Use semantic Tailwind/CSS tokens (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary-foreground`) instead of hard-coded hex values.

| Role                         | Dark theme (default `:root` / `.dark`) | Light theme (`.light`) |
| ---------------------------- | -------------------------------------- | ---------------------- |
| `--background`               | `#000000`                              | `#ffffff`              |
| `--foreground`               | `#ededed`                              | `#171717`              |
| `--card` / `--popover`       | `#171717`                              | `#fafafa` / `#ffffff`  |
| `--primary` (`--pp-primary`) | `#ededed`                              | `#171717`              |
| `--primary-foreground`       | `#000000`                              | `#ffffff`              |
| `--secondary` / `--muted`    | `#171717`                              | `#f4f4f4`              |
| `--muted-foreground`         | `#a1a1a1`                              | `#4d4d4d`              |
| `--border` / `--input`       | `#2e2e2e`                              | `#eaeaea`              |

Status tokens (`--destructive`, `--success`, `--warning`, `--info`) are reserved for semantic state feedback. Never rely on color alone to communicate state.

Arbitrary colors are allowed only when scoped to dynamic data, user content, charts, maps, syntax highlighting, or external brand marks.

## 4. Layout, Surfaces & Styling

- Reuse `cn()` for conditional class composition and existing variants (`default`, `secondary`, `outline`, `ghost`, `destructive`, `link`).
- Do not introduce a parallel CSS layer, external brand stylesheet (e.g. `.vbg-*`), or duplicate design system.
- Base radius is `--radius: 0.75rem` with Tailwind radius tokens derived from it.
- **Radius restraint:** Prefer crisp, restrained radii (`rounded-md` for controls/buttons/inputs, `rounded-lg` for cards/containers/floating bars, `rounded-sm` for badges/tags). Avoid `rounded-full` or oversized radii (`rounded-2xl` on compact bars) unless the element is semantically circular or a pill (avatars, status dots, switches, radios, slider thumbs).
- **Opaque sticky & floating surfaces:** Sticky headers, floating toolbars, and overlays must use solid opaque surface and border tokens (`bg-card`, `bg-background`, `border-border`) so scrolling content never bleeds through underneath (reserve translucency strictly for explicit Liquid Glass components).
- **Rounded-corner clipping:** On strongly rounded frames, mockups, and cards (`rounded-xl`+), use `overflow-clip isolate` on the outer shell and keep edge bars/footers solid opaque (avoid `backdrop-blur-*` on edge bars) so square child corners never bleed outside the bezel.
- **Token-driven geometry & optical balance:** Decouple corner shape from size and variant via CSS custom properties (e.g. `--button-radius`) instead of hardcoding `rounded-*` inside individual sizes; clamp radii optically on `xs`/`sm` controls and add horizontal padding compensation on `pill` text buttons.
- **Typography-first list & dial items:** Avoid wrapping every item in decorative icon boxes, borders, or ambient blur blobs when typography, opacity hierarchy, hairline ticks, and subtle positional detents establish clearer focus.
- **Composable primitives over monolithic props:** Prefer compound component trees (`Root`, `Viewport`, `List`, `Item`, optional sub-slots) with Base UI polymorphic `render` over rigid single-component `items={[...]}` schemas so one primitive adapts across navigation links, pickers, and custom layouts.
- **Zero wrapper-div glue in compound trees:** Compound primitives must be structurally self-contained — never force consumers to wrap sub-components in raw `<div className="relative">` or `<div className="flex items-center">` glue or repeat `min-w-0 flex-1`. Expose dedicated structural slots (`Header`, `Content`, `Viewport`, `Item`) that own their layout/positioning context and fold redundant inner wrappers into the parent slot (e.g. `trackClassName`/`trackStyle` on `Viewport`).
- Keep heights, spacing, and alignment consistent across sibling controls in toolbars, action bars, and dialog footers.
- For equal-height card grids (when alignment aids comparison): container `flex h-full flex-col`, body `flex-1`, footer `mt-auto`. Do not force equal height on variable editorial lists or masonry grids.

## 5. Canvas Rules by Area

Apply the right scale, density, and chrome to each area of the site:

| Area                     | Location                                                              | Primary job                                                | Density & tone                                                                                               |
| ------------------------ | --------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Portfolio / Home**     | `src/features/home/`                                                  | Introduce work, identity, and selected projects            | Spacious, calm, typography-first, signature accents restrained                                               |
| **Blog / Editorial**     | `src/features/blog/`, `src/content/`                                  | Long-form reading                                          | Comfortable measure (60–68ch), clear heading hierarchy, editorial themes (`src/styles/editorial-themes.css`) |
| **UI Studio / Registry** | `src/features/component-ui/`, `src/features/blocks/`, `src/registry/` | Inspect, preview, copy, and install interactive components | Crisp technical preview framing, clear code/API reference; interactive demos may use purposeful motion       |
| **Admin CMS**            | `src/admin/`                                                          | Manage posts, media, taxonomy, and settings efficiently    | Compact, high-utility, table/form-focused; reuse `src/admin/components/`                                     |
| **OG / Social cards**    | Static assets                                                         | Single clear statement in a feed                           | High contrast, minimal text, strong mark                                                                     |

## 6. Responsive, Overlays & Motion

- **Mobile-first safety:** Support small mobile (`xs: 400px`) through desktop (`2xl+`). Prevent unintended page-level horizontal overflow; intentional horizontal scroll is fine for tables, code blocks, carousels, and tab strips.
- **Touch targets:** Aim for ~44×44px interactive hit areas on mobile where practical.
- **Labels:** Use `whitespace-nowrap` on short buttons/tabs/pills; allow wrapping on long or narrow-viewport labels to prevent clipping. Inside compact flex rows, pair `shrink-0 whitespace-nowrap tabular-nums` on codes, counters, and timestamps with `min-w-0 flex-1 truncate` on the primary title so metadata never wraps onto two lines.
- **Overlays:** Reuse existing `Dialog`, `Drawer`, `Sheet`, `Popover`, `DropdownMenu`, and `Tooltip` primitives so focus trap, Escape handling, portals, and scroll lock work consistently. Do not manually fight `document.body.style.overflow`.
- **Motion:** Use motion for subtle feedback, state transition, or interactive component demos in `src/registry/`. Respect `prefers-reduced-motion`. In `requestAnimationFrame` loops, animate only GPU-composited properties (`transform`, `opacity`) — never mutate `width`, `height`, `boxShadow`, or per-frame `filter: blur()`. Pool repeating ticks/nodes and cache Web Audio buffers once per `AudioContext`.

## 7. Accessibility Checklist

- Use semantic HTML (`<button>`, `<a>`, headings in order); never use clickable `<div>`s for actions.
- Preserve visible `:focus-visible` states and full keyboard navigation.
- Provide meaningful `alt` text for non-decorative images and accessible names for icon buttons.
- Verify contrast in both dark and light themes.
- Handle `loading`, `empty`, `error`, and `disabled` states visibly.

## 8. Reference Screenshots

When working from a screenshot or mockup, extract layout hierarchy, spacing relationships, and interaction patterns — then translate them into this project's existing tokens and components. Never copy third-party branding, accent colors, signature pointers/icons, or sample copy/names verbatim; adapt them into PP Identity monochrome tokens, original indicators, and authentic project content.

## 9. UX Copy & Anti-Default Guardrails

- **UX Copy:** Write from the user's perspective in active voice. Name actions specifically (`Save changes`, not `Submit`) and keep the same verb through the flow (`Publish` → `Published`).
- **Errors & empty states:** State what went wrong and how to fix it without vague apologies; treat empty screens as a prompt to act.
- **Anti-default styling:** Do not accent a single word inside a headline with color or italics, do not append `→` mechanically to links/buttons, and avoid unnecessary card nesting or numbering non-sequential content.
- **Flat active indicators (no harsh glow):** Communicate active state with crisp color, weight, or geometry changes (`bg-primary`, `text-primary`, scale/width) instead of glowing `box-shadow` or `drop-shadow` halos on lines, ticks, or text labels.
- **Motion restraint:** Do not attach fade-and-slide-up entrances to every section; prefer one purposeful moment or user-triggered feedback, and cut decoration that does not serve the content.
- **Demo & showcase restraint:** Keep UI Studio demos uncluttered and product-grade — avoid multi-row settings toolbars or heavy card chrome around a preview (keep demo controls to a single minimal strip so the component owns the canvas), omit redundant summary footers or filler copy when the component already communicates its state, and wire real interactive feedback (live playback, shutter, or route transitions) instead of dead placeholder controls.
- **Demo consolidation vs. separate variations:** Show all states, sizes, and trigger patterns of compact components (e.g. badges, buttons, selects, comboboxes, drawers, sheets, switches, sliders, popovers, short text effects) together in a single `src/registry/demos/components/<name>-demo.tsx` showcase instead of splitting isolated controls into `src/registry/variants/` (which leaves the Studio canvas mostly empty). Reserve `src/registry/variants/` strictly for large, multi-part, or full-bleed UIs (e.g. full cards, multi-field forms, code blocks, file upload layouts, interactive maps/canvases, complex widgets) that cannot fit cleanly on one screen at once, and remove unused variant files when consolidating.
- **Overflow restraint:** Never apply `overflow-hidden` casually to outer wrappers, cards, or interactive stages. Clipping at the wrong layer cuts off box shadows, focus rings, tooltips, resize handles, and floating triggers. Scope `overflow-hidden` / `overflow-x-auto` / `overflow-y-auto` strictly to the innermost element that genuinely needs scrolling or masking; when third-party primitives inject inline `overflow: hidden` (e.g. `react-resizable-panels`), explicitly override it with `overflow-visible!` only where overlapping handles or visuals require it, and leave space so controls are never clipped at viewport or container edges.
