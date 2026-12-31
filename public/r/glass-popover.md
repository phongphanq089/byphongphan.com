# Glass Popover

> WebGL2 SDF liquid glass popover built natively on @base-ui/react/popover using the unified GlassSurface engine.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-popover.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-popover.tsx
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import type * as React from "react"
import { createContext, useContext } from "react"

import { cn } from "cn"

import {
  GLASS_FALLBACK_CLEAR,
  GLASS_FALLBACK_POPUP,
  GLASS_POPUP_TRANSITION,
  GLASS_READY_HANDOFF,
  GLASS_SURFACE_CONTROL,
  GLASS_SURFACE_POPUP,
} from "./glass-presets"
import { GlassSurface } from "./glass-surface"

export const GlassPopoverCreateHandle: typeof PopoverPrimitive.createHandle =
  PopoverPrimitive.createHandle

const GlassPopoverConfigContext = createContext<{
  matchWidth: boolean
}>({
  matchWidth: false,
})

export type GlassPopoverProps = PopoverPrimitive.Root.Props & {
  /** Keep popup width aligned to the trigger width. @default false */
  matchWidth?: boolean
}

/**
 * Liquid Glass Popover built natively on `@base-ui/react/popover` and the
 * unified WebGL2 `GlassSurface` engine.
 */
export function GlassPopover({
  matchWidth = false,
  ...props
}: GlassPopoverProps): React.ReactElement {
  return (
    <GlassPopoverConfigContext.Provider value={{ matchWidth }}>
      <PopoverPrimitive.Root data-slot="glass-popover" {...props} />
    </GlassPopoverConfigContext.Provider>
  )
}

export type GlassPopoverTriggerProps = PopoverPrimitive.Trigger.Props & {
  size?: "sm" | "default" | "lg"
}

export function GlassPopoverTrigger({
  className,
  size = "default",
  children,
  disabled,
  ...props
}: GlassPopoverTriggerProps): React.ReactElement {
  return (
    <PopoverPrimitive.Trigger
      data-slot="glass-popover-trigger"
      data-size={size}
      disabled={disabled}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none select-none",
        "focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-40"
      )}
      {...props}
    >
      <GlassSurface
        {...GLASS_SURFACE_CONTROL}
        intro={false}
        interactive={!disabled}
        borderRadius={9999}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full px-5 font-medium whitespace-nowrap",
          GLASS_FALLBACK_CLEAR,
          GLASS_READY_HANDOFF,
          size === "sm" && "h-9 px-4 text-sm",
          size === "default" && "h-11 text-[15px]",
          size === "lg" && "h-12 text-[15px]",
          "[&_svg]:size-4 [&_svg]:shrink-0",
          className
        )}
      >
        <span className="inline-flex items-center gap-2">
          {children}
        </span>
      </GlassSurface>
    </PopoverPrimitive.Trigger>
  )
}

export type GlassPopoverContentProps = PopoverPrimitive.Popup.Props & {
  portalProps?: PopoverPrimitive.Portal.Props
  side?: PopoverPrimitive.Positioner.Props["side"]
  align?: PopoverPrimitive.Positioner.Props["align"]
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"]
  anchor?: PopoverPrimitive.Positioner.Props["anchor"]
}

export function GlassPopoverContent({
  children,
  className,
  side = "bottom",
  align = "center",
  sideOffset = 10,
  alignOffset = 0,
  anchor,
  portalProps,
  ...props
}: GlassPopoverContentProps): React.ReactElement {
  const { matchWidth } = useContext(GlassPopoverConfigContext)

  return (
    <PopoverPrimitive.Portal {...portalProps}>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50 outline-none"
        data-slot="glass-popover-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <PopoverPrimitive.Popup
          data-slot="glass-popover-content"
          className={cn(
            "group/glass relative w-72 max-w-[calc(100vw-1rem)] rounded-[24px] outline-none",
            matchWidth && "min-w-(--anchor-width)",
            GLASS_POPUP_TRANSITION,
            className
          )}
          {...props}
        >
          <GlassSurface
            {...GLASS_SURFACE_POPUP}
            intro={false}
            interactive={false}
            width="100%"
            borderRadius={24}
            className={cn(
              "w-full rounded-[24px] p-4 text-[15px]",
              GLASS_FALLBACK_POPUP,
              GLASS_READY_HANDOFF
            )}
          >
            <div className="flex w-full flex-col gap-3">{children}</div>
          </GlassSurface>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

export function GlassPopoverTitle({
  className,
  ...props
}: PopoverPrimitive.Title.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Title
      data-slot="glass-popover-title"
      className={cn("px-1 text-base font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

export function GlassPopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props): React.ReactElement {
  return (
    <PopoverPrimitive.Description
      data-slot="glass-popover-description"
      className={cn("-mt-2 px-1 text-sm leading-relaxed opacity-70", className)}
      {...props}
    />
  )
}

export type GlassPopoverCloseProps = PopoverPrimitive.Close.Props & {
  /** `"quiet"`: soft tinted button; `"solid"`: high-contrast primary action. */
  variant?: "quiet" | "solid"
}

export function GlassPopoverClose({
  variant = "quiet",
  className,
  ...props
}: GlassPopoverCloseProps): React.ReactElement {
  const look =
    variant === "solid"
      ? "bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
      : "bg-current/10 hover:bg-current/15"

  return (
    <PopoverPrimitive.Close
      data-slot="glass-popover-close"
      className={cn(
        "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap transition-[background-color,scale] duration-150 outline-none select-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97]",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        look,
        className
      )}
      {...props}
    />
  )
}

export { GlassPopoverContent as GlassPopoverPopup, PopoverPrimitive }
export default GlassPopover

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from "@/components/glass-popover"
```

```tsx
export function DeployPopover() {
  return (
    <GlassPopover>
      <GlassPopoverTrigger>Deploy</GlassPopoverTrigger>
      <GlassPopoverContent>
        <GlassPopoverTitle>Deploy Build</GlassPopoverTitle>
        <GlassPopoverDescription>
          Choose a target environment for release v2.4.
        </GlassPopoverDescription>
        <GlassPopoverClose variant="quiet">Stage to Preview</GlassPopoverClose>
        <GlassPopoverClose variant="solid">Ship to Production</GlassPopoverClose>
      </GlassPopoverContent>
    </GlassPopover>
  )
}
```

---

## Features

- **Native `@base-ui/react/popover` Accessibility**: Full focus management, Escape dismissal, outside press handling, and ARIA attributes.
- **Unified WebGL2 Glass Surface**: Real-time refraction, pointer-driven specular lighting, and graceful CSS frosted-glass fallback when WebGL2 is unavailable.

---

## API Reference

### GlassPopover

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `matchWidth` | `boolean` | `false` | Match popup width to the trigger width. |
| `open` | `boolean` | `undefined` | Controlled open state. |
| `defaultOpen` | `boolean` | `false` | Initial uncontrolled open state. |
| `onOpenChange` | `(open: boolean) => void` | `undefined` | Callback fired when the open state changes. |

### GlassPopoverContent

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Preferred side relative to the trigger. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alignment relative to the trigger. |
