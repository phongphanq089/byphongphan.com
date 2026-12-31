# Mobile Mockup

> iPhone hardware frame with Dynamic Island, 4 titanium chassis finishes, reduced-motion-aware video, and container-scaled interactive React children.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/mobile-mockup.json
```

  
    
      - Copy and paste the mobile mockup component into your project:
      ```tsx
// ui/device-mockup/mobile-mockup.tsx
import { useId, type HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

import {
  DeviceScreenMedia,
  percent,
  roundedRect,
  type DeviceMediaProps,
} from "./shared"

const DEVICE = { width: 436, height: 904 }
const SCREEN = { x: 17, y: 15, width: 402, height: 874 }
// Tuck the screen under the bezel so subpixel rounding cannot open a gap.
const BLEED = 2

const SCREEN_PATH = roundedRect(
  SCREEN.x,
  SCREEN.y,
  SCREEN.width,
  SCREEN.height,
  62
)
// The rim ends under the bezel so its color cannot show at the screen edge.
const RIM_PATH =
  roundedRect(2.5, 1.5, 431, 901, 76) + roundedRect(11, 10, 414, 884, 67.5)
const BEZEL_PATH = roundedRect(7, 6, 422, 892, 71.5)

export type MobileMockupFinish =
  | "naturalTitanium"
  | "blackTitanium"
  | "whiteTitanium"
  | "desertTitanium"

const FINISH_PALETTES: Record<
  MobileMockupFinish,
  {
    rim: readonly { offset?: string; color: string }[]
    key: readonly { offset?: string; color: string }[]
    stroke: string
    antenna: string
  }
> = {
  naturalTitanium: {
    rim: [
      { color: "#c9c5bd" },
      { offset: ".02", color: "#8b8780" },
      { offset: ".055", color: "#efece6" },
      { offset: ".15", color: "#a8a49c" },
      { offset: ".5", color: "#8f8b83" },
      { offset: ".88", color: "#aeaaa2" },
      { offset: ".95", color: "#e6e3dc" },
      { offset: ".985", color: "#7d7972" },
      { offset: "1", color: "#b9b5ad" },
    ],
    key: [
      { color: "#d6d2ca" },
      { offset: ".4", color: "#a5a199" },
      { offset: "1", color: "#66635d" },
    ],
    stroke: "#77736c",
    antenna: "#6b6861",
  },
  blackTitanium: {
    rim: [
      { color: "#4e4e52" },
      { offset: ".02", color: "#2b2b2e" },
      { offset: ".055", color: "#636368" },
      { offset: ".15", color: "#3b3b3f" },
      { offset: ".5", color: "#2a2a2d" },
      { offset: ".88", color: "#3e3e42" },
      { offset: ".95", color: "#5c5c61" },
      { offset: ".985", color: "#222225" },
      { offset: "1", color: "#434347" },
    ],
    key: [
      { color: "#525256" },
      { offset: ".4", color: "#36363a" },
      { offset: "1", color: "#1d1d20" },
    ],
    stroke: "#2d2d30",
    antenna: "#252528",
  },
  whiteTitanium: {
    rim: [
      { color: "#f3f3f1" },
      { offset: ".02", color: "#d2d2cf" },
      { offset: ".055", color: "#ffffff" },
      { offset: ".15", color: "#e4e4e1" },
      { offset: ".5", color: "#d6d6d2" },
      { offset: ".88", color: "#e7e7e4" },
      { offset: ".95", color: "#fafafa" },
      { offset: ".985", color: "#c6c6c2" },
      { offset: "1", color: "#ebebea" },
    ],
    key: [
      { color: "#f6f6f4" },
      { offset: ".4", color: "#dcdcd9" },
      { offset: "1", color: "#b6b6b2" },
    ],
    stroke: "#bdbdb9",
    antenna: "#b5b5b1",
  },
  desertTitanium: {
    rim: [
      { color: "#d7c3ae" },
      { offset: ".02", color: "#9c8773" },
      { offset: ".055", color: "#f0e1d1" },
      { offset: ".15", color: "#bfa892" },
      { offset: ".5", color: "#a58f79" },
      { offset: ".88", color: "#c4ad97" },
      { offset: ".95", color: "#ead8c6" },
      { offset: ".985", color: "#8c7763" },
      { offset: "1", color: "#cbb59f" },
    ],
    key: [
      { color: "#dfcbb6" },
      { offset: ".4", color: "#b39d87" },
      { offset: "1", color: "#796654" },
    ],
    stroke: "#8d7967",
    antenna: "#7d6a59",
  },
}

export interface MobileMockupProps
  extends HTMLAttributes<HTMLDivElement>, DeviceMediaProps {
  /** Hardware chassis finish. */
  finish?: MobileMockupFinish
}

export function MobileMockup({
  src,
  videoSrc,
  autoPlay = true,
  finish = "naturalTitanium",
  children,
  className,
  style,
  "aria-label": label,
  ...props
}: MobileMockupProps) {
  const id = useId()
  const palette = FINISH_PALETTES[finish]

  return (
    <div
      data-slot="mobile-mockup"
      data-finish={finish}
      className={cn(
        "relative isolate inline-block w-full align-middle",
        className
      )}
      style={{ aspectRatio: `${DEVICE.width} / ${DEVICE.height}`, ...style }}
      aria-label={videoSrc ? undefined : label}
      {...props}
    >
      <div
        className="absolute overflow-hidden bg-neutral-100 dark:bg-neutral-900"
        style={{
          left: percent(SCREEN.x - BLEED, DEVICE.width),
          top: percent(SCREEN.y - BLEED, DEVICE.height),
          width: percent(SCREEN.width + BLEED * 2, DEVICE.width),
          height: percent(SCREEN.height + BLEED * 2, DEVICE.height),
          borderRadius: `${percent(60, SCREEN.width + BLEED * 2)} / ${percent(60, SCREEN.height + BLEED * 2)}`,
        }}
      >
        <DeviceScreenMedia
          src={src}
          videoSrc={videoSrc}
          autoPlay={autoPlay}
          label={label}
        />
      </div>

      {children != null && (
        <div
          className="[container-type:size] pointer-events-none absolute"
          style={{
            left: percent(SCREEN.x, DEVICE.width),
            top: percent(SCREEN.y, DEVICE.height),
            width: percent(SCREEN.width, DEVICE.width),
            height: percent(SCREEN.height, DEVICE.height),
          }}
        >
          <div
            className="pointer-events-auto absolute top-0 left-0 origin-top-left overflow-hidden"
            style={{
              width: SCREEN.width,
              height: SCREEN.height,
              borderRadius: 60,
              transform: `scale(tan(atan2(100cqw, ${SCREEN.width}px)))`,
            }}
          >
            {children}
          </div>
        </div>
      )}

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block size-full"
        viewBox={`0 0 ${DEVICE.width} ${DEVICE.height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${id}-rim`} x2="0" y2="1">
            {palette.rim.map((stop, index) => (
              <stop
                key={index}
                offset={stop.offset}
                stopColor={stop.color}
              />
            ))}
          </linearGradient>
          <linearGradient id={`${id}-key`}>
            {palette.key.map((stop, index) => (
              <stop
                key={index}
                offset={stop.offset}
                stopColor={stop.color}
              />
            ))}
          </linearGradient>
        </defs>

        <g fill={`url(#${id}-key)`} stroke={palette.stroke} strokeWidth=".6">
          <rect x=".5" y="164" width="5" height="33" rx="1.5" />
          <rect x=".5" y="231" width="5" height="64" rx="1.5" />
          <rect x=".5" y="312" width="5" height="64" rx="1.5" />
          <rect
            x="430.5"
            y="262"
            width="5"
            height="104"
            rx="1.5"
            transform="rotate(180 433 314)"
          />
        </g>

        <path
          d={RIM_PATH}
          fill={`url(#${id}-rim)`}
          fillRule="evenodd"
          stroke={palette.stroke}
          strokeWidth=".8"
        />

        <path
          d="M2.5 92h6M427.5 92h6M2.5 812h6M427.5 812h6"
          stroke={palette.antenna}
          strokeWidth="4"
          strokeOpacity=".7"
        />

        <path d={BEZEL_PATH + SCREEN_PATH} fill="#050506" fillRule="evenodd" />
        <path d={BEZEL_PATH} stroke="#2c2b29" strokeWidth="1.5" />
        <rect x="189" y="8" width="58" height="2" rx="1" fill="#1c1c1e" />

        {/* Dynamic Island & front camera */}
        <rect x="155" y="29" width="126" height="37" rx="18.5" fill="#000" />
        <circle cx="262" cy="47.5" r="7" fill="#0b0c13" />
        <circle cx="262" cy="47.5" r="4" fill="#121a2e" />
        <circle cx="260.6" cy="46" r="1.4" fill="#41517c" />
      </svg>
    </div>
  )
}

```

      - Update import paths if your project uses a custom utility path instead of <code>@/lib/utils</code>.
    
  

---

## Usage

```tsx
import { MobileMockup } from "@/components/ui/device-mockup/mobile-mockup"
```

```tsx
export function MobilePreview() {
  return (
    <MobileMockup
      finish="naturalTitanium"
      videoSrc="/demos/preview.mp4"
      src="/demos/poster.png"
      className="max-w-[280px]"
    />
  )
}
```

---

## Features

- **4 Titanium Chassis Finishes**: `naturalTitanium`, `blackTitanium`, `whiteTitanium`, and `desertTitanium` with calibrated rim and side-key gradients.
- **Container-Scaled Interactive Children**: Scales live React trees proportionally to the `402 × 874` screen viewport using CSS container queries (`tan(atan2(100cqw, 402px))`).
- **Continuous Superellipse Geometry**: Uses Apple hardware corner ratios with a 2px bezel bleed to prevent subpixel gaps.
- **Reduced-Motion-Aware Video**: Pauses offscreen via `IntersectionObserver` and falls back to native controls when `prefers-reduced-motion: reduce` is enabled.

---

## API Reference

### MobileMockup

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `finish` | `"naturalTitanium" \| "blackTitanium" \| "whiteTitanium" \| "desertTitanium"` | `"naturalTitanium"` | Titanium chassis and side-key gradient finish. |
| `src` | `string` | `undefined` | Image URL displayed in the screen viewport (also acts as video poster). |
| `videoSrc` | `string` | `undefined` | Muted looping video URL displayed in the screen viewport. |
| `autoPlay` | `boolean` | `true` | Automatically plays `videoSrc` while visible unless reduced motion is preferred. |
| `children` | `ReactNode` | `undefined` | Interactive React content scaled to the `402 × 874` screen viewport. |
