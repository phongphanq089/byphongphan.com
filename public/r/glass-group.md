# Glass Group

> WebGL2 SDF liquid glass button group where related actions share one refracting or tinted glass lens, nest into separated clusters, and attach to GlassDropdownMenu.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-group.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-group.tsx
"use client"

import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

import { GlassLayer, type GlassMaterial } from "./liquid-glass/glass-layer"
import { GlassPopupAnchor, GlassPopupContext } from "./liquid-glass/glass-popup"

export type GlassGroupSize = "sm" | "md" | "lg"
export type GlassGroupOrientation = "horizontal" | "vertical"

export type GlassGroupProps = {
  children?: ReactNode
  /** Side by side (default) or stacked vertically. */
  orientation?: GlassGroupOrientation
  /** Height of a horizontal group: 32, 40, or 48 px. */
  size?: GlassGroupSize
  /** Glass look. Default `"tinted"`: white, or any `bg-*` class. `"clear"` refracts the page behind it. */
  material?: GlassMaterial
  /** Clear glass: how much tint covers the backdrop (0-1). */
  tint?: number
  className?: string
} & Omit<HTMLAttributes<HTMLDivElement>, "children" | "className">

export type GlassGroupItemProps = {
  children?: ReactNode
  /** Render the item on its single child element (e.g. a router `<Link>` or menu trigger). */
  asChild?: boolean
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">

type GroupContextValue = {
  size: GlassGroupSize
  vertical: boolean
}

const GroupContext = createContext<GroupContextValue>({
  size: "md",
  vertical: false,
})

const BODIES: Record<GlassGroupSize, { pad: string; stacked: string }> = {
  sm: { pad: "p-0.5", stacked: "rounded-[16px]" },
  md: { pad: "p-1", stacked: "rounded-[20px]" },
  lg: { pad: "p-1", stacked: "rounded-[24px]" },
}

const ITEM_SIZES: Record<GlassGroupSize, string> = {
  sm: "h-7 min-w-7 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5",
  md: "h-8 min-w-8 gap-2 px-3.5 text-sm [&_svg]:size-4",
  lg: "h-10 min-w-10 gap-2 px-4.5 text-[15px] [&_svg]:size-[18px]",
}

const STACKED_OPTICS = { shadowOffset: 0.35, shadowSoftness: 0.35 }
const WHITE = "bg-white text-neutral-900"

const FALLBACK: Record<GlassMaterial, string> = {
  clear:
    "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: "",
}

/**
 * Liquid Glass Group (`GlassGroup` / `GlassButtonGroup`): related actions
 * sharing a single refracting or tinted glass lens. Nest groups to space
 * distinct action clusters apart, or place inside `GlassDropdownMenu` so the
 * whole group's glass grows into the menu.
 */
export function GlassGroup({
  children,
  orientation = "horizontal",
  size = "md",
  material = "tinted",
  tint,
  className = "",
  ...rest
}: GlassGroupProps) {
  const vertical = orientation === "vertical"
  const popup = useContext(GlassPopupContext)

  const hasNestedGroup = Children.toArray(children).some(
    (child) =>
      isValidElement(child) &&
      (child.type === GlassGroup ||
        (typeof child.type === "function" &&
          child.type.name === "GlassDropdownMenu"))
  )

  if (hasNestedGroup) {
    return (
      <div
        role="group"
        data-slot="glass-group"
        data-orientation={orientation}
        className={cn(
          "inline-flex shrink-0 gap-2",
          vertical ? "flex-col items-stretch" : "items-center",
          className
        )}
        {...rest}
      >
        {children}
      </div>
    )
  }

  const white =
    material === "tinted" && !/(^|\s)!?bg-/.test(className) ? WHITE : ""
  const corners = /(^|\s)!?rounded-/.test(className)
    ? ""
    : vertical
      ? BODIES[size].stacked
      : "rounded-full"

  return (
    <div
      role="group"
      data-slot="glass-group"
      data-glass-host=""
      data-orientation={orientation}
      data-glass-fill={popup && material === "tinted" ? "" : undefined}
      className={cn(
        "relative inline-flex shrink-0 font-semibold whitespace-nowrap select-none",
        vertical ? "flex-col items-stretch" : "items-center",
        corners,
        BODIES[size].pad,
        FALLBACK[material],
        white,
        className
      )}
      {...rest}
    >
      {popup ? (
        <GlassPopupAnchor popup={popup} />
      ) : (
        <GlassLayer
          material={material}
          tint={tint}
          optics={vertical ? STACKED_OPTICS : undefined}
        />
      )}
      <GroupContext.Provider value={{ size, vertical }}>
        {children}
      </GroupContext.Provider>
    </div>
  )
}

/** One action inside a `GlassGroup`: shares the group's glass lens. */
export function GlassGroupItem({
  children,
  asChild = false,
  className = "",
  type = "button",
  ...rest
}: GlassGroupItemProps) {
  const { size } = useContext(GroupContext)
  const classes = cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none",
    "transition-opacity duration-150 hover:opacity-75",
    "focus-visible:ring-2 focus-visible:ring-[#3291FF]",
    "disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40",
    "[&_svg]:shrink-0",
    ITEM_SIZES[size],
    className
  )

  if (asChild) {
    const child = Children.only(children) as ReactElement<{
      className?: string
    }>
    return cloneElement(child, {
      ...rest,
      "data-slot": "glass-group-item",
      className: cn(classes, child.props.className),
    } as Record<string, unknown>)
  }

  return (
    <button
      data-slot="glass-group-item"
      type={type}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  )
}

/** A hairline divider between two items in a `GlassGroup`. */
export function GlassGroupSeparator({
  className = "",
}: {
  className?: string
}) {
  const { vertical } = useContext(GroupContext)

  return (
    <span
      role="separator"
      data-slot="glass-group-separator"
      aria-orientation={vertical ? "horizontal" : "vertical"}
      className={cn(
        "shrink-0 bg-current opacity-20",
        vertical ? "mx-2.5 my-0.5 h-px" : "mx-0.5 h-4 w-px",
        className
      )}
    />
  )
}

/** Non-interactive label or unit inside a `GlassGroup`. */
export function GlassGroupText({
  children,
  className = "",
  ...rest
}: {
  children?: ReactNode
  className?: string
} & Omit<HTMLAttributes<HTMLSpanElement>, "children" | "className">) {
  const { size } = useContext(GroupContext)

  return (
    <span
      data-slot="glass-group-text"
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-medium opacity-70",
        ITEM_SIZES[size],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  )
}

export {
  GlassGroup as GlassButtonGroup,
  GlassGroupItem as GlassButtonGroupItem,
  GlassGroupSeparator as GlassButtonGroupSeparator,
  GlassGroupText as GlassButtonGroupText,
}
export default GlassGroup

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import { ArchiveIcon, ArrowLeftIcon, FlagIcon } from "lucide-react"

import {
  GlassGroup,
  GlassGroupItem,
  GlassGroupSeparator,
} from "@/components/glass-group"
```

```tsx
export function MessageActions() {
  return (
    <GlassGroup aria-label="Message actions">
      <GlassGroup material="clear">
        <GlassGroupItem aria-label="Back">
          <ArrowLeftIcon />
        </GlassGroupItem>
      </GlassGroup>

      <GlassGroup material="tinted">
        <GlassGroupItem>
          <ArchiveIcon />
          Archive
        </GlassGroupItem>
        <GlassGroupSeparator />
        <GlassGroupItem>
          <FlagIcon />
          Report
        </GlassGroupItem>
      </GlassGroup>
    </GlassGroup>
  )
}
```

---

## Features

- **Shared Liquid Glass Lens**: All items inside a `GlassGroup` share a single WebGL2 `GlassLayer` lens that swells on hover and grows on press.
- **Nested Clusters**: Nesting `GlassGroup` inside `GlassGroup` automatically spaces clusters apart while keeping each cluster's glass unified.
- **`GlassDropdownMenu` Integration**: Wrap a `GlassGroup` inside `GlassDropdownMenu` and pass `asChild` on `GlassDropdownMenuTrigger` so the group's glass grows directly into the menu.
- **Clear & Tinted Materials**: Supports `material="tinted"` (with custom `bg-*` classes) and `material="clear"`, plus `horizontal` and `vertical` orientations.

---

## API Reference

### GlassGroup

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Group layout direction. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Item height and padding preset (`32px`, `40px`, `48px`). |
| `material` | `"tinted" \| "clear"` | `"tinted"` | Glass surface material. |
| `tint` | `number` | `undefined` | Backdrop tint opacity (`0-1`) for `clear` glass. |
