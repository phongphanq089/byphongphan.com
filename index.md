# Phong Phan — Dev Portfolio & UI Registry

> A pixel-perfect dev portfolio and modern component registry built natively on TanStack Start, Tailwind CSS v4, and Base UI.

## About the Author

- **Name:** Phong Phan
- **Role:** Frontend Engineer · Fullstack Capable
- **Expertise:** TanStack ecosystem, React 19, TypeScript, Design Systems, Serverless Architecture (Neon + Drizzle).
- **Website:** https://byphongphan.com
- **GitHub:** https://github.com/phongphanq089
- **LinkedIn:** www.linkedin.com/in/phong-phan-719464201
- **X (Twitter):** https://x.com/PhongPhanq089
- **Email:** phongphanq089@gmail.com

## Core Tech Stack

- **Framework:** TanStack Start (SSR / SSG, type-safe routing)
- **Styling & UI:** Tailwind CSS v4, Base UI, Motion
- **Backend (Roadmap v0.2):** Neon Postgres, Drizzle ORM, Better Auth
- **Hosting:** Netlify

## Quick Navigation

- [Home & Full Bio](https://byphongphan.com/index.md): Full raw markdown profile of Phong Phan.
- [Component Registry](https://byphongphan.com/component-ui): UI primitives, interactive cards, and responsive blocks.
- [Blocks Directory](https://byphongphan.com/blocks): Production-grade page sections and application blocks.
- [Registry Manifest](https://byphongphan.com/r/index.json): Machine-readable JSON for shadcn CLI installation.
- [Hook Registry](https://byphongphan.com/hooks): Reusable React hooks, state management utilities, and interactive logic for building modern applications.
- [Technical Blog (In Development)](https://byphongphan.com/blog): Deep dives into Browser Rendering, Hydration, and Database Internals.
- [Developer Resources (In Development)](https://byphongphan.com/resources): Curated developer bookmarks, tools, and libraries.

## CLI Usage

Install components directly via shadcn CLI:

```bash
# Add using the direct manifest URL
pnpm dlx shadcn add https://byphongphan.com/r/<component-name>.json
```

Or configure custom registry in `components.json`:

```json
{
  "registries": {
    "@byphongphan": "https://byphongphan.com/r/{name}.json"
  }
}
```

Then install by name:

```bash
pnpm dlx shadcn add @byphongphan/<component-name>
```

---

## UI Components & Primitives (48)

| Component                                                                                                | Category       | Description                                                                                                                                                                     | Direct Install                                                                  |
| :------------------------------------------------------------------------------------------------------- | :------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------ |
| [Line Nav](https://byphongphan.com/component-ui/navigation/line-nav)                                     | `navigation`   | Minimalist animated line navigation with spring-physics indicators, scroll-spy integration, and orientation variants.                                                           | `pnpm dlx shadcn add https://byphongphan.com/r/line-nav.json`                   |
| [Scroll Indicator](https://byphongphan.com/component-ui/navigation/scroll-indicator)                     | `navigation`   | Vertical scroll progress indicator with tick marks, click-to-reveal section titles, Web Audio micro-interactions, and spring physics.                                           | `pnpm dlx shadcn add https://byphongphan.com/r/scroll-indicator.json`           |
| [Middle Truncation](https://byphongphan.com/component-ui/text/middle-truncation)                         | `text`         | Canvas-measured binary search text truncation preserving the start and end of strings with responsive resize sync.                                                              | `pnpm dlx shadcn add https://byphongphan.com/r/middle-truncation.json`          |
| [Badge](https://byphongphan.com/component-ui/data-display/badge)                                         | `data-display` | A versatile, subtle badge component with calibrated proportions, translucent status tints, micro dots, and geometric contour variants.                                          | `pnpm dlx shadcn add https://byphongphan.com/r/badge.json`                      |
| [Breadcrumb](https://byphongphan.com/component-ui/navigation/breadcrumb)                                 | `navigation`   | Displays the path to the current resource using an accessible hierarchy of links and separators.                                                                                | `pnpm dlx shadcn add https://byphongphan.com/r/breadcrumb.json`                 |
| [Button](https://byphongphan.com/component-ui/button/button)                                             | `button`       | Displays a button or a component that looks like a button with calibrated variants and sizes.                                                                                   | `pnpm dlx shadcn add https://byphongphan.com/r/button.json`                     |
| [Dialog](https://byphongphan.com/component-ui/interactive/dialog)                                        | `interactive`  | A modal window overlaid on either the primary window or another dialog window, rendering content inert underneath.                                                              | `pnpm dlx shadcn add https://byphongphan.com/r/dialog.json`                     |
| [Dropdown Menu](https://byphongphan.com/component-ui/interactive/dropdown-menu)                          | `interactive`  | Displays a menu to the user — such as a set of actions or functions — triggered by a button.                                                                                    | `pnpm dlx shadcn add https://byphongphan.com/r/dropdown-menu.json`              |
| [Popover](https://byphongphan.com/component-ui/interactive/popover)                                      | `interactive`  | Displays rich content in a portal, triggered by a button.                                                                                                                       | `pnpm dlx shadcn add https://byphongphan.com/r/popover.json`                    |
| [Select](https://byphongphan.com/component-ui/interactive/select)                                        | `interactive`  | Displays a list of options for the user to pick from — triggered by a button.                                                                                                   | `pnpm dlx shadcn add https://byphongphan.com/r/select.json`                     |
| [Sheet](https://byphongphan.com/component-ui/interactive/sheet)                                          | `interactive`  | Extends the Dialog component to display content that complements the main content of the screen.                                                                                | `pnpm dlx shadcn add https://byphongphan.com/r/sheet.json`                      |
| [Tabs](https://byphongphan.com/component-ui/navigation/tabs)                                             | `navigation`   | A set of layered sections of content — known as tab panels — that are displayed one at a time.                                                                                  | `pnpm dlx shadcn add https://byphongphan.com/r/tabs.json`                       |
| [Tooltip](https://byphongphan.com/component-ui/interactive/tooltip)                                      | `interactive`  | A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.                                                   | `pnpm dlx shadcn add https://byphongphan.com/r/tooltip.json`                    |
| [Card](https://byphongphan.com/component-ui/card/card)                                                   | `card`         | Displays a card with header, content, and footer.                                                                                                                               | `pnpm dlx shadcn add https://byphongphan.com/r/card.json`                       |
| [Scroll Area](https://byphongphan.com/component-ui/data-display/scroll-area)                             | `data-display` | Augments native scroll functionality with auto, hover, and always visibility modes, custom variants, scrollbar gutter reserve, keyboard navigation, and high-contrast styling.  | `pnpm dlx shadcn add https://byphongphan.com/r/scroll-area.json`                |
| [Drawer](https://byphongphan.com/component-ui/interactive/drawer)                                        | `interactive`  | An interactive overlay and bottom sheet component powered by Base UI with swipe-to-dismiss, snap points, nested stacks, customizable positions, and inset or straight variants. | `pnpm dlx shadcn add https://byphongphan.com/r/drawer.json`                     |
| [Unboxing Bucket](https://byphongphan.com/component-ui/interactive/unboxing-bucket)                      | `interactive`  | Interactive 3D unboxing container animation with emerging spring-physics feature chips.                                                                                         | `pnpm dlx shadcn add https://byphongphan.com/r/unboxing-bucket.json`            |
| [Time Scrubber](https://byphongphan.com/component-ui/interactive/time-scrubber)                          | `interactive`  | Tactile physics-based time dial with spring momentum, fling kinematics, rolling blur digits, and sub-pixel tick rendering.                                                      | `pnpm dlx shadcn add https://byphongphan.com/r/time-scrubber.json`              |
| [Code Block](https://byphongphan.com/component-ui/data-display/code-block)                               | `data-display` | Syntax-highlighted code surface powered by Shiki with line numbers, line highlighting, collapsible blocks, diff mode, and copy actions.                                         | `pnpm dlx shadcn add https://byphongphan.com/r/code-block.json`                 |
| [Map](https://byphongphan.com/component-ui/data-display/map)                                             | `data-display` | High-performance interactive vector map powered by MapLibre GL with dark/light themes, custom markers, popups, controls, routes, arcs, GeoJSON, and clustering.                 | `pnpm dlx shadcn add https://byphongphan.com/r/map.json`                        |
| [Text Hover Effect](https://byphongphan.com/component-ui/text/text-hover-effect)                         | `text`         | Interactive typographic SVG reveal effect that traces strokes on mount and reveals a vibrant radial gradient mask following cursor movement.                                    | `pnpm dlx shadcn add https://byphongphan.com/r/text-hover-effect.json`          |
| [Background Gradient Cursor](https://byphongphan.com/component-ui/background/background-gradient-cursor) | `background`   | Interactive ambient canvas surface featuring cursor-tracking radial mask, procedural dots, dynamic grid lines, and directional linear gradients.                                | `pnpm dlx shadcn add https://byphongphan.com/r/background-gradient-cursor.json` |
| [Spotlight Card](https://byphongphan.com/component-ui/card/spotlight-card)                               | `card`         | Interactive surface with radial cursor spotlight illumination, dynamic 1px masked border glow, and smooth 3D tilt perspective.                                                  | `pnpm dlx shadcn add https://byphongphan.com/r/spotlight-card.json`             |
| [Border Glow](https://byphongphan.com/component-ui/card/border-glow)                                     | `card`         | Interactive surface with cursor-tracking mesh gradient edge illumination, outer atmospheric aura, and entry sweep animation.                                                    | `pnpm dlx shadcn add https://byphongphan.com/r/border-glow.json`                |
| [Underline to Background](https://byphongphan.com/component-ui/text/underline-to-background)             | `text`         | Fluid typographic micro-interaction where an underline smoothly expands into a full background fill on hover with inverted text contrast.                                       | `pnpm dlx shadcn add https://byphongphan.com/r/underline-to-background.json`    |
| [Underline Animation](https://byphongphan.com/component-ui/text/underline-animation)                     | `text`         | Minimalist typographic hover underline animation that smoothly expands symmetrically from center (or directionally) with font-proportional line metrics.                        | `pnpm dlx shadcn add https://byphongphan.com/r/underline-animation.json`        |
| [Letter 3D Swap](https://byphongphan.com/component-ui/text/letter-3d-swap)                               | `text`         | Isometric 3D typography swap micro-interaction where characters rotate on multi-directional axes on hover with configurable stagger delays.                                     | `pnpm dlx shadcn add https://byphongphan.com/r/letter-3d-swap.json`             |
| [Typing Text](https://byphongphan.com/component-ui/text/typing-text)                                     | `text`         | Realistic human typewriter effect with organic timing variance, simulated QWERTY typos with self-correction, and select-sweep erasure.                                          | `pnpm dlx shadcn add https://byphongphan.com/r/typing-text.json`                |
| [Swoosh Text](https://byphongphan.com/component-ui/text/swoosh-text)                                     | `text`         | Physical 3D extruded typography simulation with pointer-reactive dynamic lighting, spring velocity kick, and interactive mechanical keycap sink physics.                        | `pnpm dlx shadcn add https://byphongphan.com/r/swoosh-text.json`                |
| [Plucked Text](https://byphongphan.com/component-ui/text/plucked-text)                                   | `text`         | A headline sitting on an acoustic string you can pluck, strum and let ring, simulated with real harmonic standing wave physics.                                                 | `pnpm dlx shadcn add https://byphongphan.com/r/plucked-text.json`               |
| [Cradle Text](https://byphongphan.com/component-ui/text/cradle-text)                                     | `text`         | A headline hung like a Newton's cradle, so a knock on one letter clacks through the word, simulated with pendulum collision physics.                                            | `pnpm dlx shadcn add https://byphongphan.com/r/cradle-text.json`                |
| [Elastic Slider](https://byphongphan.com/component-ui/interactive/elastic-slider)                        | `interactive`  | A tactile spring-physics slider with boundary rubber-banding, magnetic decile damping, text-dodging handle, and full WAI-ARIA accessibility.                                    | `pnpm dlx shadcn add https://byphongphan.com/r/elastic-slider.json`             |
| [Corner Button](https://byphongphan.com/component-ui/button/corner-button)                               | `button`       | An animated tactile button featuring orbiting corner dots, expanding dashed CAD lines, and smooth ambient backdrop glow transitions.                                            | `pnpm dlx shadcn add https://byphongphan.com/r/corner-button.json`              |
| [Spotlight Text](https://byphongphan.com/component-ui/text/spotlight-text)                               | `text`         | Interactive giant cropped typography with procedural canvas grain texture, radial pointer-tracking spotlight mask, and autonomous figure-8 drift.                               | `pnpm dlx shadcn add https://byphongphan.com/r/spotlight-text.json`             |
| [Glass Select](https://byphongphan.com/component-ui/glass/glass-select)                                  | `glass`        | WebGL2 SDF liquid glass select built natively on @base-ui/react/select: the list swells out of its trigger on a stretching neck that thins, snaps, and retracts smoothly.       | `pnpm dlx shadcn add https://byphongphan.com/r/glass-select.json`               |
| [Glass Dropdown Menu](https://byphongphan.com/component-ui/glass/glass-dropdown-menu)                    | `glass`        | WebGL2 SDF liquid glass dropdown menu built natively on @base-ui/react/menu: the menu swells out of its trigger on a stretching neck, morphs, or grows smoothly.                | `pnpm dlx shadcn add https://byphongphan.com/r/glass-dropdown-menu.json`        |
| [Glass Popover](https://byphongphan.com/component-ui/glass/glass-popover)                                | `glass`        | WebGL2 SDF liquid glass popover built natively on @base-ui/react/popover: a pill trigger morphs into a floating glass card and returns letter by letter on close.               | `pnpm dlx shadcn add https://byphongphan.com/r/glass-popover.json`              |
| [Glass Button](https://byphongphan.com/component-ui/glass/glass-button)                                  | `glass`        | WebGL2 SDF liquid glass button built natively on @base-ui/react/button that swells under the pointer, grows on press, and stretches like gel when held and dragged.             | `pnpm dlx shadcn add https://byphongphan.com/r/glass-button.json`               |
| [Glass Slider](https://byphongphan.com/component-ui/glass/glass-slider)                                  | `glass`        | WebGL2 SDF liquid glass slider built natively on @base-ui/react/slider where the resting pill morphs into a refracting glass lens with velocity-driven squash and stretch.      | `pnpm dlx shadcn add https://byphongphan.com/r/glass-slider.json`               |
| [Glass Combobox](https://byphongphan.com/component-ui/glass/glass-combobox)                              | `glass`        | WebGL2 SDF liquid glass combobox built natively on @base-ui/react/combobox with live filtering, multi-select chips, and stretch/morph/grow opening physics.                     | `pnpm dlx shadcn add https://byphongphan.com/r/glass-combobox.json`             |
| [Glass Date Picker](https://byphongphan.com/component-ui/glass/glass-date-picker)                        | `glass`        | WebGL2 SDF liquid glass date picker combining GlassPopover, GlassButton, and Calendar (@daypicker/react) with stretch, morph, and grow opening physics.                         | `pnpm dlx shadcn add https://byphongphan.com/r/glass-date-picker.json`          |
| [Glass Checkbox](https://byphongphan.com/component-ui/glass/glass-checkbox)                              | `glass`        | WebGL2 SDF liquid glass checkbox built natively on @base-ui/react/checkbox with a refracting glass cap, animated stroke check, indeterminate state, and CSS fallback.           | `pnpm dlx shadcn add https://byphongphan.com/r/glass-checkbox.json`             |
| [Glass Radio](https://byphongphan.com/component-ui/glass/glass-radio)                                    | `glass`        | WebGL2 SDF liquid glass radio group built natively on @base-ui/react/radio-group and @base-ui/react/radio with refracting glass caps and CSS fallback.                          | `pnpm dlx shadcn add https://byphongphan.com/r/glass-radio.json`                |
| [Glass Switch](https://byphongphan.com/component-ui/glass/glass-switch)                                  | `glass`        | WebGL2 SDF liquid glass switch built natively on @base-ui/react/switch where the pill knob swells into a refracting glass lens as it slides across the track.                   | `pnpm dlx shadcn add https://byphongphan.com/r/glass-switch.json`               |
| [Glass Tabs](https://byphongphan.com/component-ui/glass/glass-tabs)                                      | `glass`        | WebGL2 SDF liquid glass tabs built natively on @base-ui/react/tabs (following COSS UI's Tabs anatomy) with a spring-animated active pill and underline variant.                 | `pnpm dlx shadcn add https://byphongphan.com/r/glass-tabs.json`                 |
| [Glass Group](https://byphongphan.com/component-ui/glass/glass-group)                                    | `glass`        | WebGL2 SDF liquid glass button group where related actions share one refracting or tinted glass lens, nest into separated clusters, and attach to GlassDropdownMenu.            | `pnpm dlx shadcn add https://byphongphan.com/r/glass-group.json`                |
| [Slide to Unlock](https://byphongphan.com/component-ui/button/slide-to-unlock)                           | `button`       | The iconic iOS tactile slider featuring authentic text shimmer, squircle thumb, spring recoil physics, and velocity flick commitment.                                           | `pnpm dlx shadcn add https://byphongphan.com/r/slide-to-unlock.json`            |
| [macOS Toast](https://byphongphan.com/component-ui/interactive/macos-toast)                              | `interactive`  | macOS Sequoia-inspired stacked glass notification system with four-layer zero-bleed occlusion, 3D deck expansion, inline reply, live progress, and Web Audio chimes.            | `pnpm dlx shadcn add https://byphongphan.com/r/macos-toast.json`                |

---

## Interactive Blocks (8)

| Block                                                                             | Category    | Description                                                                                                                                       | Live Preview                                                         | Direct Install                                                          |
| :-------------------------------------------------------------------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| [Not Found 01](https://byphongphan.com/blocks/404-page/not-found-01)              | `404-page`  | A 404 page with a playable brick breaker game.                                                                                                    | [Preview](https://byphongphan.com/blocks-preview/not-found-01)       | `pnpm dlx shadcn add https://byphongphan.com/r/not-found-01.json`       |
| [Not Found Gravity](https://byphongphan.com/blocks/404-page/not-found-02)         | `404-page`  | Interactive 404 error page with 2D physics gravity, falling blocks, and draggable elements.                                                       | [Preview](https://byphongphan.com/blocks-preview/not-found-02)       | `pnpm dlx shadcn add https://byphongphan.com/r/not-found-02.json`       |
| [Not Found Pixel Trail](https://byphongphan.com/blocks/404-page/not-found-03)     | `404-page`  | Interactive 404 digital void experience featuring dynamic cursor pixel trails and terminal status diagnostics.                                    | [Preview](https://byphongphan.com/blocks-preview/not-found-03)       | `pnpm dlx shadcn add https://byphongphan.com/r/not-found-03.json`       |
| [Not Found ASCII Skyline](https://byphongphan.com/blocks/404-page/not-found-04)   | `404-page`  | Interactive 404 error page with procedural ASCII matrix cityscape, raycasted windows, and dynamic avoidance physics.                              | [Preview](https://byphongphan.com/blocks-preview/not-found-04)       | `pnpm dlx shadcn add https://byphongphan.com/r/not-found-04.json`       |
| [Login 01](https://byphongphan.com/blocks/auth/login-01)                          | `auth`      | Split-screen modern authentication screen with photography hero, tracked typography, and full dark mode support.                                  | [Preview](https://byphongphan.com/blocks-preview/login-01)           | `pnpm dlx shadcn add https://byphongphan.com/r/login-01.json`           |
| [Stats Cards 01](https://byphongphan.com/blocks/marketing/stats-cards-01)         | `marketing` | Overlapping interactive marketing stats cards with spring physics hover, metrics showcase, and dark mode support.                                 | [Preview](https://byphongphan.com/blocks-preview/stats-cards-01)     | `pnpm dlx shadcn add https://byphongphan.com/r/stats-cards-01.json`     |
| [Koi Background](https://byphongphan.com/blocks/marketing/koi-background)         | `marketing` | Interactive ambient koi pond background surface featuring fluid dynamics, water caustics, multi-joint fish flocking, and mouse-feeding mechanics. | [Preview](https://byphongphan.com/blocks-preview/koi-background)     | `pnpm dlx shadcn add https://byphongphan.com/r/koi-background.json`     |
| [Artcraft Scroll 01](https://byphongphan.com/blocks/marketing/artcraft-scroll-01) | `marketing` | Interactive 5-stage kinetic rail scroll scrubber landing page with synchronized skeleton sections, physics inspector, and overview zoom lens.     | [Preview](https://byphongphan.com/blocks-preview/artcraft-scroll-01) | `pnpm dlx shadcn add https://byphongphan.com/r/artcraft-scroll-01.json` |

---

## Custom Hooks (21)

| Hook                                                                                | Description                                                                                                                                                    | Direct Install                                                                 |
| :---------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| [useClickOutside](https://byphongphan.com/r/use-click-outside.json)                 | Detects clicks outside of a target element.                                                                                                                    | `pnpm dlx shadcn add https://byphongphan.com/r/use-click-outside.json`         |
| [useMediaQuery](https://byphongphan.com/r/use-media-query.json)                     | Listens for media query changes and returns a boolean.                                                                                                         | `pnpm dlx shadcn add https://byphongphan.com/r/use-media-query.json`           |
| [useCopyToClipboard](https://byphongphan.com/r/use-copy-to-clipboard.json)          | Copies text to clipboard with feedback.                                                                                                                        | `pnpm dlx shadcn add https://byphongphan.com/r/use-copy-to-clipboard.json`     |
| [useIntersectionObserver](https://byphongphan.com/r/use-intersection-observer.json) | Triggers when an element enters or leaves the viewport.                                                                                                        | `pnpm dlx shadcn add https://byphongphan.com/r/use-intersection-observer.json` |
| [useDebounce](https://byphongphan.com/r/use-debounce.json)                          | Debounces a value or function for better performance.                                                                                                          | `pnpm dlx shadcn add https://byphongphan.com/r/use-debounce.json`              |
| [useDebouncedCallback](https://byphongphan.com/r/use-debounced-callback.json)       | Creates a debounced version of a callback function with cancellation, flush, and max-wait controls.                                                            | `pnpm dlx shadcn add https://byphongphan.com/r/use-debounced-callback.json`    |
| [useLocalStorage](https://byphongphan.com/r/use-local-storage.json)                 | Syncs state with localStorage across browser sessions.                                                                                                         | `pnpm dlx shadcn add https://byphongphan.com/r/use-local-storage.json`         |
| [useToggle](https://byphongphan.com/r/use-toggle.json)                              | Toggles a boolean state value with memoized handlers.                                                                                                          | `pnpm dlx shadcn add https://byphongphan.com/r/use-toggle.json`                |
| [usePrevious](https://byphongphan.com/r/use-previous.json)                          | Stores previous value of a state or prop across renders.                                                                                                       | `pnpm dlx shadcn add https://byphongphan.com/r/use-previous.json`              |
| [useHover](https://byphongphan.com/r/use-hover.json)                                | Tracks hover state of a target element with optional delay.                                                                                                    | `pnpm dlx shadcn add https://byphongphan.com/r/use-hover.json`                 |
| [usePreventBodyScroll](https://byphongphan.com/r/use-prevent-body-scroll.json)      | Prevents background scrolling with layout shift compensation and iOS Safari support.                                                                           | `pnpm dlx shadcn add https://byphongphan.com/r/use-prevent-body-scroll.json`   |
| [useScrollPosition](https://byphongphan.com/r/use-scroll-position.json)             | Tracks scroll coordinates and direction in real time for the window or a specific scrollable element.                                                          | `pnpm dlx shadcn add https://byphongphan.com/r/use-scroll-position.json`       |
| [useNetwork](https://byphongphan.com/r/use-network.json)                            | Tracks the browser's online and offline status and provides available network connection details such as connection type, downlink speed, and round-trip time. | `pnpm dlx shadcn add https://byphongphan.com/r/use-network.json`               |
| [usePageLeave](https://byphongphan.com/r/use-page-leave.json)                       | Detects when the cursor leaves the viewport and provides exit-intent detection with configurable boundary filtering and trigger frequency.                     | `pnpm dlx shadcn add https://byphongphan.com/r/use-page-leave.json`            |
| [useIsFirstRender](https://byphongphan.com/r/use-is-first-render.json)              | Determines whether the current render is the initial mount, returning true on the first render and false on subsequent re-renders.                             | `pnpm dlx shadcn add https://byphongphan.com/r/use-is-first-render.json`       |
| [useStateHistory](https://byphongphan.com/r/use-state-history.json)                 | Provides state management with undo, redo, and time-travel capabilities through a chronological history of state snapshots.                                    | `pnpm dlx shadcn add https://byphongphan.com/r/use-state-history.json`         |
| [useSelection](https://byphongphan.com/r/use-selection.json)                        | Manages single, multi, and batch selection states with Set-based O(1) lookups and range selection.                                                             | `pnpm dlx shadcn add https://byphongphan.com/r/use-selection.json`             |
| [usePagination](https://byphongphan.com/r/use-pagination.json)                      | Controls dataset pagination metrics, slice bounds, and UI navigation range with ellipsis handling.                                                             | `pnpm dlx shadcn add https://byphongphan.com/r/use-pagination.json`            |
| [useMap](https://byphongphan.com/r/use-map.json)                                    | A reactive Map instance synchronized with React state that triggers re-renders on mutation.                                                                    | `pnpm dlx shadcn add https://byphongphan.com/r/use-map.json`                   |
| [useListState](https://byphongphan.com/r/use-list-state.json)                       | Manages array state with declarative helper methods for insertion, removal, reordering, and item transformations.                                              | `pnpm dlx shadcn add https://byphongphan.com/r/use-list-state.json`            |
| [useDisclosure](https://byphongphan.com/r/use-disclosure.json)                      | Manages boolean open/close state for modals, dialogs, drawers, and collapsibles with memoized handlers.                                                        | `pnpm dlx shadcn add https://byphongphan.com/r/use-disclosure.json`            |

---

## Technical Blog (Roadmap v0.2)

- Upcoming deep dives covering React 19 concurrent rendering, TanStack Start internals, fluid animation physics, and fullstack serverless architecture.

---

## Admin CMS & Content Platform (Roadmap v0.2)

- Serverless PostgreSQL with **Neon** + **Drizzle ORM**
- Social authentication & session management with **Better Auth**
- Cloudflare R2 / ImageKit media CDN pipeline
- Transactional notification delivery with **Resend**
