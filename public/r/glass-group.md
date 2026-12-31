# Glass Group

> WebGL2 SDF liquid glass button group where related actions share a GlassSurface and nested clusters merge via GlassGroup.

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
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

import {
  GLASS_FALLBACK_CLEAR,
  GLASS_READY_HANDOFF,
  GLASS_SURFACE_CONTROL,
  GLASS_SURFACE_TINTED,
} from "./glass-presets"
import { GlassSurface } from "./glass-surface"

export type GlassMaterial = "clear" | "tinted"
export type GlassGroupSize = "sm" | "md" | "lg"
export type GlassGroupOrientation = "horizontal" | "vertical"

export type GlassGroupProps = {
  children?: ReactNode
  /** Side by side (default) or stacked vertically. */
  orientation?: GlassGroupOrientation
  /** Height of a horizontal group: 32, 40, or 48 px. */
  size?: GlassGroupSize
  /** Glass look. Default `"clear"` (translucent iOS Liquid Glass); `"tinted"` adds frosted/colored tint. */
  material?: GlassMaterial
  /** Clear/tinted glass: how much tint covers the backdrop (0-1). */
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

const BODIES: Record<
  GlassGroupSize,
  { pad: string; stacked: string; radius: number }
> = {
  sm: { pad: "p-0.5", stacked: "rounded-[16px]", radius: 16 },
  md: { pad: "p-1", stacked: "rounded-[20px]", radius: 20 },
  lg: { pad: "p-1", stacked: "rounded-[24px]", radius: 24 },
}

const ITEM_SIZES: Record<GlassGroupSize, string> = {
  sm: "h-7 min-w-7 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5",
  md: "h-8 min-w-8 gap-2 px-3.5 text-sm [&_svg]:size-4",
  lg: "h-10 min-w-10 gap-2 px-4.5 text-[15px] [&_svg]:size-[18px]",
}

const TINTED_FALLBACK =
  "border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/15 dark:text-white data-[ink=dark]:text-neutral-900 data-[ink=light]:text-white"

/**
 * Liquid Glass Group (`GlassGroup` / `GlassButtonGroup`): related actions
 * sharing a single refracting or tinted glass lens. Nest groups to space
 * distinct action clusters apart.
 */
export function GlassGroup({
  children,
  orientation = "horizontal",
  size = "md",
  material = "clear",
  tint,
  className = "",
  ...rest
}: GlassGroupProps) {
  const vertical = orientation === "vertical"
  const probeRef = useRef<HTMLSpanElement>(null)
  const [resolvedTint, setResolvedTint] = useState<string>("#ffffff")

  const hasNestedGroup = Children.toArray(children).some(
    (child) =>
      isValidElement(child) &&
      (child.type === GlassGroup ||
        (typeof child.type === "function" &&
          child.type.name === "GlassDropdownMenu"))
  )

  const hasCustomBg = /(^|\s)!?bg-/.test(className)

  useLayoutEffect(() => {
    if (material !== "tinted" || !hasCustomBg || hasNestedGroup) return
    const read = () => {
      const el = probeRef.current
      if (!el) return
      const bg = getComputedStyle(el).backgroundColor
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
        setResolvedTint(bg)
      }
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    })
    return () => observer.disconnect()
  }, [material, hasCustomBg, hasNestedGroup, className])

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

  const corners = /(^|\s)!?rounded-/.test(className)
    ? ""
    : vertical
      ? BODIES[size].stacked
      : "rounded-full"

  const isColoredTint = material === "tinted" && hasCustomBg
  const surfaceProps = isColoredTint
    ? {
        ...GLASS_SURFACE_TINTED,
        tint: resolvedTint,
        tintOpacity: tint ?? GLASS_SURFACE_TINTED.tintOpacity,
      }
    : {
        ...GLASS_SURFACE_CONTROL,
        tintOpacity: tint ?? GLASS_SURFACE_CONTROL.tintOpacity,
      }
  const fallbackClass =
    material === "clear"
      ? GLASS_FALLBACK_CLEAR
      : isColoredTint
        ? "shadow-sm"
        : TINTED_FALLBACK

  return (
    <div
      role="group"
      data-slot="glass-group"
      data-orientation={orientation}
      className="relative inline-flex shrink-0"
      {...rest}
    >
      {isColoredTint && (
        <span
          ref={probeRef}
          aria-hidden="true"
          className={cn("pointer-events-none hidden", className)}
        />
      )}
      <GlassSurface
        {...surfaceProps}
        intro={false}
        interactive={false}
        borderRadius={vertical ? BODIES[size].radius : 9999}
        shadow={vertical ? 0.35 : 0.5}
        className={cn(
          "inline-flex shrink-0 font-semibold whitespace-nowrap select-none",
          vertical ? "flex-col items-stretch" : "items-center",
          corners,
          BODIES[size].pad,
          fallbackClass,
          className,
          GLASS_READY_HANDOFF
        )}
      >
        <div
          className={cn(
            "flex w-full",
            vertical ? "flex-col items-stretch" : "items-center"
          )}
        >
          <GroupContext.Provider value={{ size, vertical }}>
            {children}
          </GroupContext.Provider>
        </div>
      </GlassSurface>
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

- **Shared Liquid Glass Lens**: All items inside a `GlassGroup` share a unified `GlassSurface` lens with SDF merging (`GlassGroup`) when clusters are nested.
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
