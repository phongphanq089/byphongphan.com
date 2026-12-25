# Ruler Wheel

> Composable, GPU-composited tactile ruler wheel for mobile navigation and precision value picking with delayed pointer capture, spring fling physics, and Web Audio haptics.

## Engineering Highlights

- **Compound Architecture**: Composed of `RulerWheelRoot`, `RulerWheelViewport`, `RulerWheelScale`, `RulerWheelFocusIndicator`, `RulerWheelList`, `RulerWheelItem`, and optional stepper/readout controls.
- **60–120fps GPU Compositing**: Ticks are pooled in `O(1)` DOM nodes and animated strictly with `transform: translate3d(...) scaleX(...) scaleY(...)` and `opacity` — zero per-frame layout thrashing or `filter: blur()`.
- **Projected Landing Spring**: Computes the fling landing target on release and carries it home with a single critically damped spring.
- **Delayed Pointer Capture + Drag Guard**: Defers `setPointerCapture` past a `6px` drag threshold and locks out orthogonal horizontal swipes so native `<a>` / `<Link>` taps and parent drawers coexist cleanly.
- **Zero-GC Web Audio**: Caches a single pre-baked noise `AudioBuffer` per instance and unlocks cleanly on user gesture.

---

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/ruler-wheel.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/ruler-wheel/index.ts
export { useRulerWheel } from "./context"
export {
  RulerWheelNext,
  RulerWheelPrevious,
  RulerWheelReadout,
} from "./ruler-wheel-controls"
export {
  RulerWheelItem,
  RulerWheelItemCode,
  RulerWheelItemContent,
  RulerWheelItemMedia,
  RulerWheelItemMeta,
  RulerWheelList,
} from "./ruler-wheel-item"
export { RulerWheelRoot } from "./ruler-wheel-root"
export {
  RulerWheelFocusIndicator,
  RulerWheelScale,
} from "./ruler-wheel-scale"
export { RulerWheelViewport } from "./ruler-wheel-viewport"
export type {
  RulerWheelActivationMode,
  RulerWheelControlButtonProps,
  RulerWheelCurve,
  RulerWheelFocusIndicatorProps,
  RulerWheelHandle,
  RulerWheelItemCodeProps,
  RulerWheelItemContentProps,
  RulerWheelItemMediaProps,
  RulerWheelItemMetaProps,
  RulerWheelItemProps,
  RulerWheelListProps,
  RulerWheelReadoutProps,
  RulerWheelRootProps,
  RulerWheelScaleProps,
  RulerWheelSide,
  RulerWheelSoundProfile,
  RulerWheelSoundPulseType,
  RulerWheelViewportProps,
} from "./types"

```

      - Update the import paths to match your project structure.
    
  

---

## Anatomy

```text
RulerWheelRoot
├── RulerWheelViewport
│   ├── RulerWheelScale
│   ├── RulerWheelFocusIndicator
│   └── RulerWheelList
│       └── RulerWheelItem (polymorphic via `render`)
│           ├── RulerWheelItemCode
│           ├── RulerWheelItemMedia
│           └── RulerWheelItemContent
├── RulerWheelPrevious
├── RulerWheelNext
└── RulerWheelReadout
```

---

## Usage

### 1. Mobile Navigation with Semantic Links

```tsx
import {
  RulerWheelFocusIndicator,
  RulerWheelItem,
  RulerWheelItemCode,
  RulerWheelItemContent,
  RulerWheelList,
  RulerWheelRoot,
  RulerWheelScale,
  RulerWheelViewport,
} from "@/components/ruler-wheel"

export function MobileNavWheel() {
  return (
    <RulerWheelRoot
      rulerSide="left"
      curve="curved"
      radius={460}
      arcStepDeg={5.8}
      activeOffset={22}
      sound="knob"
      subTicksPerItem={2}
    >
      <RulerWheelViewport className="h-[360px]">
        <RulerWheelScale />
        <RulerWheelFocusIndicator variant="needle" />
        <RulerWheelList aria-label="Primary navigation">
          <RulerWheelItem value="/home" render={<a href="/home" />}>
            <RulerWheelItemContent title="Overview" />
            <RulerWheelItemMeta>01</RulerWheelItemMeta>
          </RulerWheelItem>
        </RulerWheelList>
      </RulerWheelViewport>
    </RulerWheelRoot>
  )
}
```

### 2. Controlled Value Picker

```tsx
<RulerWheelRoot
  value={year}
  onValueChange={(val) => setYear(val)}
  curve="flat"
  infinite={false}
  activationMode="center-first"
  subTicksPerItem={3}
>
  <RulerWheelViewport className="h-60">
    <RulerWheelScale />
    <RulerWheelList aria-label="Select year">
      {years.map((y) => (
        <RulerWheelItem key={y} value={y}>
          <RulerWheelItemContent title={y} />
        </RulerWheelItem>
      ))}
    </RulerWheelList>
  </RulerWheelViewport>
</RulerWheelRoot>
```

---

## API Reference

### RulerWheelRoot

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `string` | `undefined` | Controlled active item value. |
| `defaultValue` | `string` | `undefined` | Initial active item value (uncontrolled). |
| `onValueChange` | `(value: string, index: number) => void` | `undefined` | Fires when the centered active item changes. |
| `onSelect` | `(value: string, index: number, event) => void` | `undefined` | Fires on genuine item activation (tap/click/Enter). |
| `rulerSide` | `"right" \| "left"` | `"right"` | Places the ruler scale on the right or left edge. |
| `curve` | `"curved" \| "flat"` | `"curved"` | Arc dial projection or linear ruler motion. |
| `radius` | `number` | `290` | Arc circle radius in pixels for `curved` mode. |
| `arcStepDeg` | `number` | `8.5` | Angular spacing in degrees between adjacent items along the arc. |
| `activeOffset` | `number` | `18` | Horizontal detent pop-out distance in pixels for the centered item. |
| `activationMode` | `"instant" \| "center-first"` | `"instant"` | Activate immediately on tap, or center off-axis items first. |
| `sound` | `"knob" \| "wheel" \| "camera" \| false` | `"knob"` | Tactile Web Audio profile or `false` to disable. |
| `infinite` | `boolean` | `true` | Enables seamless wrap-around scrolling. |
| `snap` | `boolean` | `true` | Snaps to the nearest item after fling deceleration. |

### RulerWheelFocusIndicator

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"needle" \| "bracket" \| "chevron"` | `"needle"` | Micro-square + hairline needle (`needle`), vertical accent bar (`bracket`), or minimal chevron (`chevron`). |
