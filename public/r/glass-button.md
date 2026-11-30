# Glass Button

> WebGL2 SDF liquid glass button built natively on @base-ui/react/button that swells under the pointer, grows on press, and stretches like gel when held and dragged.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-button.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/button/glass-button.tsx
"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import {
  Children,
  cloneElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

import { GlassLayer, type GlassMaterial } from "../liquid-glass/glass-layer"

export type GlassButtonSize = "sm" | "md" | "lg" | "xl"

export type GlassButtonProps = {
  children?: ReactNode
  /** Glass look. Default `"clear"`. */
  material?: GlassMaterial
  size?: GlassButtonSize
  /** An icon element (e.g. a lucide-react icon). */
  icon?: ReactNode
  iconPosition?: "start" | "end"
  /** Clear glass: how much tint covers the backdrop (0-1). */
  tint?: number
  /** Hold and drag: the button follows the pointer, stretches along the pull, and swings back when released. @default true */
  pull?: boolean
  /** Render the glass on the single child element (e.g. a router `<Link>`) instead of a `<button>`. */
  asChild?: boolean
  className?: string
} & Omit<ButtonPrimitive.Props, "children" | "className" | "render">

const SIZES: Record<GlassButtonSize, string> = {
  sm: "h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5",
  md: "h-10 gap-2 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]",
  xl: "h-16 gap-2.5 px-8 text-lg [&_svg]:size-5",
}

const FALLBACK: Record<GlassMaterial, string> = {
  clear:
    "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: "",
}

/**
 * Liquid Glass Button built natively on `@base-ui/react/button` and the
 * WebGL2 SDF `GlassLayer` engine. Swells under the pointer, grows on press,
 * and stretches like gel when held and dragged.
 */
export function GlassButton({
  children,
  material = "clear",
  size = "md",
  icon,
  iconPosition = "end",
  tint,
  pull = true,
  asChild = false,
  className = "",
  type = "button",
  ...rest
}: GlassButtonProps) {
  const own = asChild
    ? `${(Children.only(children) as ReactElement<{ className?: string }>).props.className ?? ""} ${className}`
    : className
  const corners = /(^|\s)!?rounded-/.test(own) ? "" : "rounded-full"

  const classes = cn(
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold whitespace-nowrap outline-none select-none",
    "focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40",
    "[&_svg]:shrink-0",
    corners,
    SIZES[size],
    FALLBACK[material]
  )

  const renderContent = (label: ReactNode) => (
    <>
      <GlassLayer material={material} tint={tint} pull={pull} />
      {icon && iconPosition === "start" && icon}
      {label}
      {icon && iconPosition === "end" && icon}
    </>
  )

  if (asChild) {
    const child = Children.only(children) as ReactElement<{
      className?: string
      children?: ReactNode
    }>
    return cloneElement(
      child,
      {
        ...rest,
        "data-slot": "glass-button",
        "data-glass-host": "",
        className: cn(classes, child.props.className, className),
      } as HTMLAttributes<HTMLElement> & Record<string, unknown>,
      renderContent(child.props.children)
    )
  }

  return (
    <ButtonPrimitive
      data-slot="glass-button"
      data-glass-host=""
      type={type}
      className={cn(classes, className)}
      {...rest}
    >
      {renderContent(children)}
    </ButtonPrimitive>
  )
}

export default GlassButton

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import { ArrowRightIcon } from "lucide-react"

import { GlassButton } from "@/components/button/glass-button"
```

```tsx
export function ActionBar() {
  return (
    <div className="flex items-center gap-3">
      <GlassButton icon={<ArrowRightIcon />}>Get started</GlassButton>
      <GlassButton material="tinted" className="bg-sky-500 text-white">
        Save
      </GlassButton>
    </div>
  )
}
```

---

## Features

- **Native `@base-ui/react/button` Accessibility**: Full keyboard, disabled, focus-visible, and `asChild` support.
- **Gel-Like Pull Physics**: Holding and dragging stretches the glass along the pointer (`pull={true}`) before springing back into place.
- **Clear & Tinted Materials**: `material="clear"` refracts the live page behind the button; `material="tinted"` takes any Tailwind background color class while keeping liquid specular highlights.
- **Zero-WebGL2 Fallback**: Gracefully falls back to frosted CSS glass when WebGL2 is unavailable.

---

## API Reference

### GlassButton

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `material` | `"clear" \| "tinted"` | `"clear"` | Liquid glass surface material. |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | Button height and padding preset. |
| `icon` | `React.ReactNode` | `undefined` | Optional icon rendered alongside the label. |
| `iconPosition` | `"start" \| "end"` | `"end"` | Position of the `icon` relative to `children`. |
| `tint` | `number` | `undefined` | Backdrop tint opacity (`0-1`) for `clear` glass. |
| `pull` | `boolean` | `true` | Enables elastic drag-pull physics on pointer hold. |
| `asChild` | `boolean` | `false` | Attaches liquid glass onto a single child element (e.g. a router `Link`). |
