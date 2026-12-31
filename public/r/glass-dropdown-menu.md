# Glass Dropdown Menu

> WebGL2 SDF liquid glass dropdown menu built natively on @base-ui/react/menu using the unified GlassSurface engine.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-dropdown-menu.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-dropdown-menu.tsx
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import type * as React from "react"
import { Children, createContext, useContext } from "react"

import { cn } from "@/lib/utils"

import {
  GLASS_FALLBACK_CLEAR,
  GLASS_FALLBACK_POPUP,
  GLASS_POPUP_TRANSITION,
  GLASS_READY_HANDOFF,
  GLASS_SURFACE_CONTROL,
  GLASS_SURFACE_POPUP,
} from "./glass-presets"
import { GlassSurface } from "./glass-surface"

export const GlassDropdownMenuCreateHandle: typeof MenuPrimitive.createHandle =
  MenuPrimitive.createHandle

const GlassDropdownMenuConfigContext = createContext<{
  matchWidth: boolean
}>({
  matchWidth: false,
})

const ROW_CLASS =
  "relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none transition-colors duration-100 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-current/10 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&>svg:not([class*='opacity-'])]:opacity-80"

const SURFACE_CLASS = cn(
  "min-w-48 rounded-3xl p-1.5 text-[15px] outline-none",
  GLASS_FALLBACK_POPUP,
  GLASS_READY_HANDOFF
)

export type GlassDropdownMenuProps = MenuPrimitive.Root.Props & {
  /** Keep popup width aligned to the trigger width. @default false */
  matchWidth?: boolean
}

/**
 * Liquid Glass Dropdown Menu built natively on `@base-ui/react/menu` and the
 * unified WebGL2 `GlassSurface` engine.
 */
export function GlassDropdownMenu({
  matchWidth = false,
  ...props
}: GlassDropdownMenuProps): React.ReactElement {
  return (
    <GlassDropdownMenuConfigContext.Provider value={{ matchWidth }}>
      <MenuPrimitive.Root data-slot="glass-dropdown-menu" {...props} />
    </GlassDropdownMenuConfigContext.Provider>
  )
}

export const GlassDropdownMenuPortal: typeof MenuPrimitive.Portal =
  MenuPrimitive.Portal

export type GlassDropdownMenuTriggerProps = MenuPrimitive.Trigger.Props & {
  size?: "sm" | "default" | "lg"
  /** Render the trigger onto its single child element (e.g. a GlassGroupItem). */
  asChild?: boolean
}

export function GlassDropdownMenuTrigger({
  className,
  size = "default",
  asChild = false,
  children,
  disabled,
  ...props
}: GlassDropdownMenuTriggerProps): React.ReactElement {
  if (asChild) {
    return (
      <MenuPrimitive.Trigger
        render={Children.only(children) as React.ReactElement}
        disabled={disabled}
        {...props}
      />
    )
  }

  return (
    <MenuPrimitive.Trigger
      data-slot="glass-dropdown-menu-trigger"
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
    </MenuPrimitive.Trigger>
  )
}

export type GlassDropdownMenuContentProps = MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  side?: MenuPrimitive.Positioner.Props["side"]
  anchor?: MenuPrimitive.Positioner.Props["anchor"]
  portalProps?: MenuPrimitive.Portal.Props
}

export function GlassDropdownMenuContent({
  children,
  className,
  sideOffset = 10,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  anchor,
  portalProps,
  ...props
}: GlassDropdownMenuContentProps): React.ReactElement {
  const { matchWidth } = useContext(GlassDropdownMenuConfigContext)

  return (
    <GlassDropdownMenuPortal {...portalProps}>
      <MenuPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50 outline-none"
        data-slot="glass-dropdown-menu-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="glass-dropdown-menu-content"
          className={cn(
            "group/glass relative rounded-3xl outline-none",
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
            className={cn("w-full", SURFACE_CLASS)}
          >
            <div className="flex w-full flex-col">{children}</div>
          </GlassSurface>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </GlassDropdownMenuPortal>
  )
}

export function GlassDropdownMenuGroup({
  className,
  ...props
}: MenuPrimitive.Group.Props): React.ReactElement {
  return (
    <MenuPrimitive.Group
      data-slot="glass-dropdown-menu-group"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

export function GlassDropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}): React.ReactElement {
  return (
    <MenuPrimitive.GroupLabel
      data-inset={inset}
      data-slot="glass-dropdown-menu-label"
      className={cn(
        "px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none data-inset:ps-9",
        className
      )}
      {...props}
    />
  )
}

export function GlassDropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props): React.ReactElement {
  return (
    <MenuPrimitive.Separator
      data-slot="glass-dropdown-menu-separator"
      className={cn("mx-3.5 my-1 h-px shrink-0 bg-current/15", className)}
      {...props}
    />
  )
}

export function GlassDropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"kbd">): React.ReactElement {
  return (
    <kbd
      data-slot="glass-dropdown-menu-shortcut"
      className={cn(
        "ms-auto pl-6 font-sans text-[13px] font-normal tracking-wide opacity-50",
        className
      )}
      {...props}
    />
  )
}

function resolveGlassItemStyle<TState>(
  index: number,
  style:
    | React.CSSProperties
    | ((state: TState) => React.CSSProperties | undefined)
    | undefined
): React.CSSProperties | ((state: TState) => React.CSSProperties) {
  const baseVars: React.CSSProperties & { "--glass-i"?: number } = {
    "--glass-i": index,
  }

  return typeof style === "function"
    ? (state: TState) => ({ ...baseVars, ...style(state) })
    : { ...baseVars, ...style }
}

export type GlassDropdownMenuItemProps = MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
  /** Queue index for staggered item reveal inside GlassDropdownMenuContent. */
  index?: number
}

export function GlassDropdownMenuItem({
  className,
  inset,
  variant = "default",
  index = 0,
  style,
  ...props
}: GlassDropdownMenuItemProps): React.ReactElement {
  return (
    <MenuPrimitive.Item
      data-inset={inset}
      data-variant={variant}
      data-slot="glass-dropdown-menu-item"
      style={resolveGlassItemStyle(index, style)}
      className={cn(
        ROW_CLASS,
        "data-inset:ps-9",
        "data-[variant=destructive]:text-red-600 dark:data-[variant=destructive]:text-red-400",
        "data-[variant=destructive]:data-[highlighted]:bg-red-500/12",
        className
      )}
      {...props}
    />
  )
}

export type GlassDropdownMenuLinkItemProps = MenuPrimitive.LinkItem.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
  /** Queue index for staggered item reveal inside GlassDropdownMenuContent. */
  index?: number
}

export function GlassDropdownMenuLinkItem({
  className,
  inset,
  variant = "default",
  closeOnClick = true,
  index = 0,
  style,
  ...props
}: GlassDropdownMenuLinkItemProps): React.ReactElement {
  return (
    <MenuPrimitive.LinkItem
      closeOnClick={closeOnClick}
      data-inset={inset}
      data-variant={variant}
      data-slot="glass-dropdown-menu-link-item"
      style={resolveGlassItemStyle(index, style)}
      className={cn(
        ROW_CLASS,
        "data-inset:ps-9",
        "data-[variant=destructive]:text-red-600 dark:data-[variant=destructive]:text-red-400",
        "data-[variant=destructive]:data-[highlighted]:bg-red-500/12",
        className
      )}
      {...props}
    />
  )
}

export type GlassDropdownMenuCheckboxItemProps =
  MenuPrimitive.CheckboxItem.Props & {
    variant?: "default" | "switch"
    /** Queue index for staggered item reveal inside GlassDropdownMenuContent. */
    index?: number
  }

export function GlassDropdownMenuCheckboxItem({
  className,
  children,
  checked,
  variant = "default",
  index = 0,
  style,
  ...props
}: GlassDropdownMenuCheckboxItemProps): React.ReactElement {
  return (
    <MenuPrimitive.CheckboxItem
      checked={checked}
      data-slot="glass-dropdown-menu-checkbox-item"
      style={resolveGlassItemStyle(index, style)}
      className={cn(
        ROW_CLASS,
        variant === "switch" && "justify-between gap-4 pe-2.5",
        className
      )}
      {...props}
    >
      {variant === "switch" ? (
        <>
          <span className="truncate">{children}</span>
          <MenuPrimitive.CheckboxItemIndicator
            className="inline-flex h-5 w-8.5 shrink-0 items-center rounded-full bg-current/20 p-0.5 transition-colors duration-200 outline-none data-checked:bg-current/85 data-disabled:opacity-60"
            keepMounted
          >
            <span className="pointer-events-none block size-4 rounded-full bg-white shadow-sm transition-transform duration-150 in-[[data-slot=glass-dropdown-menu-checkbox-item][data-checked]]:translate-x-3.5 dark:bg-neutral-950" />
          </MenuPrimitive.CheckboxItemIndicator>
        </>
      ) : (
        <>
          <span className="truncate">{children}</span>
          <MenuPrimitive.CheckboxItemIndicator className="ms-auto pl-4">
            <CheckIcon aria-hidden="true" className="size-3.5" />
          </MenuPrimitive.CheckboxItemIndicator>
        </>
      )}
    </MenuPrimitive.CheckboxItem>
  )
}

export function GlassDropdownMenuRadioGroup({
  className,
  ...props
}: MenuPrimitive.RadioGroup.Props): React.ReactElement {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="glass-dropdown-menu-radio-group"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

export type GlassDropdownMenuRadioItemProps = MenuPrimitive.RadioItem.Props & {
  /** Queue index for staggered item reveal inside GlassDropdownMenuContent. */
  index?: number
}

export function GlassDropdownMenuRadioItem({
  className,
  children,
  index = 0,
  style,
  ...props
}: GlassDropdownMenuRadioItemProps): React.ReactElement {
  return (
    <MenuPrimitive.RadioItem
      data-slot="glass-dropdown-menu-radio-item"
      style={resolveGlassItemStyle(index, style)}
      className={cn(ROW_CLASS, className)}
      {...props}
    >
      <span className="truncate">{children}</span>
      <MenuPrimitive.RadioItemIndicator className="ms-auto pl-4">
        <span aria-hidden className="block size-2 rounded-full bg-current" />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

export function GlassDropdownMenuSub(
  props: MenuPrimitive.SubmenuRoot.Props
): React.ReactElement {
  return (
    <MenuPrimitive.SubmenuRoot data-slot="glass-dropdown-menu-sub" {...props} />
  )
}

export type GlassDropdownMenuSubTriggerProps =
  MenuPrimitive.SubmenuTrigger.Props & {
    inset?: boolean
    /** Queue index for staggered item reveal inside GlassDropdownMenuContent. */
    index?: number
  }

export function GlassDropdownMenuSubTrigger({
  className,
  inset,
  index = 0,
  style,
  children,
  ...props
}: GlassDropdownMenuSubTriggerProps): React.ReactElement {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-inset={inset}
      data-slot="glass-dropdown-menu-sub-trigger"
      style={resolveGlassItemStyle(index, style)}
      className={cn(
        ROW_CLASS,
        "data-inset:ps-9 data-popup-open:bg-current/10",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon
        aria-hidden="true"
        className="ms-auto size-4 opacity-50 rtl:-scale-x-100"
      />
    </MenuPrimitive.SubmenuTrigger>
  )
}

export type GlassDropdownMenuSubContentProps = MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  side?: MenuPrimitive.Positioner.Props["side"]
  portalProps?: MenuPrimitive.Portal.Props
}

export function GlassDropdownMenuSubContent({
  className,
  children,
  sideOffset = 14,
  alignOffset = -6,
  align = "start",
  side = "inline-end",
  portalProps,
  ...props
}: GlassDropdownMenuSubContentProps): React.ReactElement {
  return (
    <MenuPrimitive.Portal {...portalProps}>
      <MenuPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        className="isolate z-50 outline-none"
        data-slot="glass-dropdown-menu-sub-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="glass-dropdown-menu-sub-content"
          className={cn(
            "group/glass relative rounded-3xl outline-none",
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
            className={cn("w-full", SURFACE_CLASS)}
          >
            <div className="flex w-full flex-col">{children}</div>
          </GlassSurface>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export default GlassDropdownMenu

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from "@/components/glass-dropdown-menu"
```

```tsx
export function ActionsMenu() {
  return (
    <GlassDropdownMenu>
      <GlassDropdownMenuTrigger>Actions</GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent>
        <GlassDropdownMenuItem index={0}>Profile</GlassDropdownMenuItem>
        <GlassDropdownMenuItem index={1}>Settings</GlassDropdownMenuItem>
        <GlassDropdownMenuSeparator />
        <GlassDropdownMenuItem index={2} variant="destructive">
          Delete
        </GlassDropdownMenuItem>
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  )
}
```

---

## Features

- **Native `@base-ui/react/menu` Accessibility**: Full keyboard navigation, typeahead, checkbox/switch items, radio groups, link items, and nested submenus.
- **WebGL2 SDF Liquid Glass (Menu & Submenu)**: Root menus and nested submenus render on `GlassSurface` for consistent real-time refraction, pointer-driven surface light, and graceful CSS fallback when WebGL2 is unavailable.
- **Staggered Item Reveal**: Menu items cascade smoothly on open via `--glass-i` and exit cleanly with Base UI `data-ending-style`.

---

## API Reference

### GlassDropdownMenu

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `matchWidth` | `boolean` | `false` | Match popup width to the trigger width. |
| `open` | `boolean` | `undefined` | Controlled open state. |
| `defaultOpen` | `boolean` | `false` | Initial uncontrolled open state. |
| `onOpenChange` | `(open: boolean) => void` | `undefined` | Callback fired when the open state changes. |
