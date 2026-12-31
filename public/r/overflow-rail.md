# Overflow Rail

> Composable horizontal overflow rail with native 120fps touch scrolling, CSS mask-image edge fades, delayed pointer drag with Click Guard, and spring fling physics.

## Engineering Highlights

- **Native 120fps Mobile Touch + CSS Scroll-Snap Sync**: Touch devices (`pointerType === "touch"`) scroll through the browser's native compositor with `overscroll-x-contain` and `touch-pan-x`. Native `snap-x snap-proximity` activates when idle and automatically yields during desktop pointer drag or spring animations so detents never stutter.
- **Scroll-Linked CSS `mask-image` Edge Fade**: `OverflowRailViewport` dynamically updates `--rail-fade-l` and `--rail-fade-r` CSS variables on scroll—making edge fades completely background-agnostic across solid, gradient, or translucent surfaces without needing `--rail-surface` overrides.
- **Delayed Pointer Capture + Click Guard**: Desktop mouse dragging defers `setPointerCapture` past a `5px` threshold and suppresses trailing `click` events via `onClickCapture`, so interactive `<button>` and `<a>` items remain crisp to click while dragging across them never triggers accidental navigation.
- **rAF-Coalesced Zero-Rerender Metrics**: Native scroll events coalesce into a single `requestAnimationFrame` pass; `scrollProgress` and `overscrollX` live in `MotionValue<number>` instances so progress bars and rubber-band edge pulls animate at 60–120fps without React re-renders.
- **Keyboard & Focus-In Auto-Reveal**: Supports `ArrowLeft`, `ArrowRight`, `Home`, and `End` keys, and automatically scrolls clipped focused descendants into view during `Tab` navigation.

---

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/overflow-rail.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install motion lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/overflow-rail/index.ts
export { useOverflowRail } from "./context"
export {
  OverflowRailControls,
  OverflowRailCounter,
  OverflowRailFade,
  OverflowRailNext,
  OverflowRailPrevious,
  OverflowRailProgress,
} from "./overflow-rail-controls"
export { OverflowRail, OverflowRailRoot } from "./overflow-rail-root"
export {
  OverflowRailContent,
  OverflowRailHeader,
  OverflowRailItem,
  OverflowRailViewport,
} from "./overflow-rail-viewport"
export type {
  OverflowRailContentProps,
  OverflowRailContextValue,
  OverflowRailControlsProps,
  OverflowRailCounterProps,
  OverflowRailFadeProps,
  OverflowRailFadeSide,
  OverflowRailHandle,
  OverflowRailHeaderProps,
  OverflowRailItemProps,
  OverflowRailMetrics,
  OverflowRailNavButtonProps,
  OverflowRailNavPlacement,
  OverflowRailNavSize,
  OverflowRailNavVariant,
  OverflowRailProgressProps,
  OverflowRailProps,
  OverflowRailScrollOptions,
  OverflowRailSnap,
  OverflowRailSpringPreset,
  OverflowRailViewportProps,
} from "./types"

```

      - Update the import paths to match your project structure.
    
  

---

## Anatomy

```text
OverflowRail (or OverflowRailRoot)
├── OverflowRailHeader (optional title + counter + controls row)
├── OverflowRailContent (relative flex container for viewport + overlay/inline arrows)
│   ├── OverflowRailPrevious (overlay | inline)
│   ├── OverflowRailViewport (CSS mask-image fade + internal spring track)
│   │   └── OverflowRailItem (snap target)
│   ├── OverflowRailNext (overlay | inline)
│   └── OverflowRailFade (optional explicit surface gradient)
└── OverflowRailProgress
```

---

## Usage

### 1. Inline Ghost Controls (Filter Chips / Tabs)

```tsx
import {
  OverflowRail,
  OverflowRailContent,
  OverflowRailItem,
  OverflowRailNext,
  OverflowRailPrevious,
  OverflowRailViewport,
} from "@/components/overflow-rail"

export function CategoryRail({ items }: { items: string[] }) {
  return (
    <OverflowRail drag wheelScroll>
      <OverflowRailContent className="gap-0.5">
        <OverflowRailPrevious
          placement="inline"
          variant="ghost"
          size="sm"
          hideWhenDisabled
        />
        <OverflowRailViewport
          fade="both"
          fadeSize={28}
          trackClassName="gap-1.5"
        >
          {items.map((item) => (
            <OverflowRailItem key={item}>
              <button className="h-7 rounded-full px-3 text-xs font-medium">
                {item}
              </button>
            </OverflowRailItem>
          ))}
        </OverflowRailViewport>
        <OverflowRailNext
          placement="inline"
          variant="ghost"
          size="sm"
          hideWhenDisabled
        />
      </OverflowRailContent>
    </OverflowRail>
  )
}
```

### 2. Imperative Handle & Header Controls

```tsx
import { useRef } from "react"
import {
  OverflowRail,
  OverflowRailContent,
  OverflowRailControls,
  OverflowRailCounter,
  OverflowRailHeader,
  OverflowRailNext,
  OverflowRailPrevious,
  OverflowRailProgress,
  OverflowRailViewport,
  type OverflowRailHandle,
} from "@/components/overflow-rail"

export function ControlledShelf() {
  const railRef = useRef<OverflowRailHandle>(null)

  return (
    <OverflowRail ref={railRef} step={0.8} className="space-y-3">
      <OverflowRailHeader>
        <OverflowRailCounter />
        <OverflowRailControls>
          <OverflowRailPrevious placement="inline" variant="outline" size="sm" hideWhenDisabled={false} />
          <OverflowRailNext placement="inline" variant="outline" size="sm" hideWhenDisabled={false} />
        </OverflowRailControls>
      </OverflowRailHeader>
      <OverflowRailContent>
        <OverflowRailViewport>{/* OverflowRailItem children */}</OverflowRailViewport>
      </OverflowRailContent>
      <OverflowRailProgress />
    </OverflowRail>
  )
}
```

---

## Props

### `OverflowRail`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `drag` | `boolean` | `true` | Enables desktop pointer drag-to-scroll with delayed capture and Click Guard. |
| `wheelScroll` | `boolean` | `false` | Converts vertical mouse wheel deltas into spring-smoothed horizontal scrolling. |
| `snap` | `"none" \| "start" \| "center"` | `"none"` | Snap alignment for `OverflowRailItem` elements on fling, step, or idle touch. |
| `rubberBand` | `boolean` | `true` | Applies asymptotic rubber-band overscroll resistance at track edges. |
| `step` | `number` | `0.78` | Fraction of viewport width (`<= 1`) or pixel distance (`> 1`) per arrow click. |
| `springPreset` | `"crisp" \| "silky" \| "bouncy"` | `"silky"` | Physics preset for programmatic scrolling and fling deceleration. |
| `onProgressChange` | `(progress: number) => void` | — | Callback fired with normalized scroll progress (`0` to `1`). |
| `onClickGuardTrigger` | `() => void` | — | Callback fired when Click Guard blocks an accidental click after dragging. |

### `OverflowRailViewport`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `fade` | `"both" \| "left" \| "right" \| "none"` | `"both"` | Controls which edges receive the dynamic CSS `mask-image` fade. |
| `fadeSize` | `number` | `32` | Maximum fade width in pixels once scrolled past the edge. |
| `trackClassName` | `string` | — | Optional class names forwarded to the internal spring-animated track `motion.div`. |
| `trackStyle` | `React.CSSProperties` | — | Optional inline styles merged onto the internal spring-animated track `motion.div`. |

### `OverflowRailPrevious` / `OverflowRailNext`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `placement` | `"overlay" \| "inline"` | `"overlay"` | Floating edge overlay or inline flex sibling button. |
| `variant` | `"outline" \| "ghost" \| "solid"` | `"outline"` | Visual style using semantic PP Identity tokens. |
| `size` | `"sm" \| "md"` | `"md"` | Button dimensions (`28px` or `32px`, with `44px` touch-hit expansion inline). |
| `hideWhenDisabled` | `boolean` | `placement === "overlay"` | Collapses or hides the button when the rail is at that boundary. |
| `hideOnTouch` | `boolean` | `placement === "overlay"` | Hides overlay arrows on coarse-pointer touch devices so users swipe freely. |
