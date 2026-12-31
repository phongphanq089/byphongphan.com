# Glass Combobox

> WebGL2 SDF liquid glass combobox built natively on @base-ui/react/combobox with live filtering and multi-select chips.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-combobox.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-combobox.tsx
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react"
import * as React from "react"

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

export const GlassComboboxContext = React.createContext<{
  anchorRef: React.RefObject<Element | null> | null
  multiple: boolean
  matchWidth: boolean
}>({
  anchorRef: null,
  multiple: false,
  matchWidth: true,
})

export type GlassComboboxProps<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
> = ComboboxPrimitive.Root.Props<Value, Multiple, Item> & {
  /** Keep popup width aligned to the anchor width. @default true */
  matchWidth?: boolean
}

/**
 * Liquid Glass Combobox built natively on `@base-ui/react/combobox` and the
 * unified WebGL2 `GlassSurface` engine.
 */
export function GlassCombobox<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
>({
  matchWidth = true,
  ...props
}: GlassComboboxProps<Value, Multiple, Item>): React.ReactElement {
  const anchorRef = React.useRef<Element | null>(null)

  return (
    <GlassComboboxContext.Provider
      value={{ anchorRef, multiple: !!props.multiple, matchWidth }}
    >
      <ComboboxPrimitive.Root data-slot="glass-combobox" {...props} />
    </GlassComboboxContext.Provider>
  )
}

export type GlassComboboxInputProps = Omit<
  ComboboxPrimitive.Input.Props,
  "size"
> & {
  showTrigger?: boolean
  showClear?: boolean
  startAddon?: React.ReactNode
  size?: "sm" | "default" | "lg"
  ref?: React.Ref<HTMLInputElement>
  triggerProps?: ComboboxPrimitive.Trigger.Props
  clearProps?: ComboboxPrimitive.Clear.Props
}

export function GlassComboboxInput({
  className,
  showTrigger = true,
  showClear = false,
  startAddon,
  size = "default",
  triggerProps,
  clearProps,
  ...props
}: GlassComboboxInputProps): React.ReactElement {
  const { anchorRef } = React.useContext(GlassComboboxContext)

  return (
    <ComboboxPrimitive.InputGroup
      ref={anchorRef as React.Ref<HTMLDivElement> | null}
      data-slot="glass-combobox-input-group"
      data-size={size}
      className="relative flex w-full items-center rounded-full outline-none select-none focus-within:ring-1 focus-within:ring-black/15 has-disabled:cursor-not-allowed has-disabled:opacity-40 dark:focus-within:ring-white/25"
    >
      <GlassSurface
        {...GLASS_SURFACE_CONTROL}
        intro={false}
        interactive={false}
        width="100%"
        borderRadius={9999}
        className={cn(
          "flex w-full items-center gap-2 rounded-full px-4 font-medium",
          GLASS_FALLBACK_CLEAR,
          GLASS_READY_HANDOFF,
          size === "sm" && "h-9 px-3.5 text-sm",
          size === "default" && "h-11 text-[15px]",
          size === "lg" && "h-12 text-[15px]"
        )}
      >
        <div className="flex w-full items-center gap-2">
          {startAddon && (
            <span
              aria-hidden="true"
              data-slot="glass-combobox-start-addon"
              className="pointer-events-none flex shrink-0 items-center opacity-60 [&>svg]:size-4"
            >
              {startAddon}
            </span>
          )}
          <ComboboxPrimitive.Input
            data-slot="glass-combobox-input"
            className={cn(
              "min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-current placeholder:opacity-50",
              className
            )}
            {...props}
          />
          {showClear && (
            <ComboboxPrimitive.Clear
              data-slot="glass-combobox-clear"
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-60 transition-opacity outline-none hover:opacity-100 [&>svg]:size-3.5"
              {...clearProps}
            >
              <XIcon aria-hidden="true" />
            </ComboboxPrimitive.Clear>
          )}
          {showTrigger && (
            <ComboboxPrimitive.Trigger
              data-slot="glass-combobox-trigger"
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-60 transition-opacity outline-none hover:opacity-100 [&>svg]:size-4"
              {...triggerProps}
            >
              <ComboboxPrimitive.Icon data-slot="glass-combobox-icon">
                <ChevronsUpDownIcon aria-hidden="true" />
              </ComboboxPrimitive.Icon>
            </ComboboxPrimitive.Trigger>
          )}
        </div>
      </GlassSurface>
    </ComboboxPrimitive.InputGroup>
  )
}

export function GlassComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Trigger
      className={className}
      data-slot="glass-combobox-trigger"
      {...props}
    >
      {children}
    </ComboboxPrimitive.Trigger>
  )
}

export function GlassComboboxClear({
  className,
  ...props
}: ComboboxPrimitive.Clear.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Clear
      className={className}
      data-slot="glass-combobox-clear"
      {...props}
    />
  )
}

export function GlassComboboxChipsInput({
  className,
  ...props
}: Omit<ComboboxPrimitive.Input.Props, "size"> & {
  ref?: React.Ref<HTMLInputElement>
}): React.ReactElement {
  return (
    <ComboboxPrimitive.Input
      data-slot="glass-combobox-chips-input"
      className={cn(
        "h-7 min-w-20 flex-1 bg-transparent px-1 text-sm text-inherit outline-none placeholder:text-current placeholder:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export function GlassComboboxChips({
  className,
  children,
  startAddon,
  ...props
}: ComboboxPrimitive.Chips.Props & {
  startAddon?: React.ReactNode
}): React.ReactElement {
  const { anchorRef } = React.useContext(GlassComboboxContext)

  return (
    <ComboboxPrimitive.Chips
      data-slot="glass-combobox-chips"
      ref={anchorRef as React.Ref<HTMLDivElement> | null}
      className={cn(
        "relative flex w-full rounded-2xl outline-none select-none",
        "focus-within:ring-1 focus-within:ring-black/15 dark:focus-within:ring-white/25",
        "has-disabled:cursor-not-allowed has-disabled:opacity-40",
        className
      )}
      {...props}
    >
      <GlassSurface
        {...GLASS_SURFACE_CONTROL}
        intro={false}
        interactive={false}
        width="100%"
        borderRadius={16}
        className={cn(
          "flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-2xl px-3 py-2 text-[15px]",
          GLASS_FALLBACK_CLEAR,
          GLASS_READY_HANDOFF
        )}
      >
        <div className="flex w-full flex-wrap items-center gap-1.5">
          {startAddon && (
            <span
              aria-hidden="true"
              data-slot="glass-combobox-start-addon"
              className="pointer-events-none flex h-7 shrink-0 items-center pe-0.5 opacity-60 [&>svg]:size-4"
            >
              {startAddon}
            </span>
          )}
          {children}
        </div>
      </GlassSurface>
    </ComboboxPrimitive.Chips>
  )
}

export function GlassComboboxChip({
  children,
  className,
  removeProps,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  removeProps?: ComboboxPrimitive.ChipRemove.Props
}): React.ReactElement {
  return (
    <ComboboxPrimitive.Chip
      data-slot="glass-combobox-chip"
      className={cn(
        "inline-flex h-7 items-center gap-1 rounded-full bg-current/10 ps-2.5 pe-1 text-xs font-medium outline-none",
        className
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <GlassComboboxChipRemove {...removeProps} />
    </ComboboxPrimitive.Chip>
  )
}

export function GlassComboboxChipRemove({
  className,
  ...props
}: ComboboxPrimitive.ChipRemove.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.ChipRemove
      data-slot="glass-combobox-chip-remove"
      className={cn(
        "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-60 transition-opacity hover:bg-current/10 hover:opacity-100 [&>svg]:size-3",
        className
      )}
      {...props}
    >
      <XIcon aria-hidden="true" />
    </ComboboxPrimitive.ChipRemove>
  )
}

export type GlassComboboxContentProps = ComboboxPrimitive.Popup.Props & {
  align?: ComboboxPrimitive.Positioner.Props["align"]
  sideOffset?: ComboboxPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: ComboboxPrimitive.Positioner.Props["alignOffset"]
  side?: ComboboxPrimitive.Positioner.Props["side"]
  anchor?: ComboboxPrimitive.Positioner.Props["anchor"]
  portalProps?: ComboboxPrimitive.Portal.Props
}

export function GlassComboboxContent({
  className,
  children,
  side = "bottom",
  sideOffset = 10,
  alignOffset = 0,
  align = "center",
  anchor: anchorProp,
  portalProps,
  ...props
}: GlassComboboxContentProps): React.ReactElement {
  const { anchorRef, matchWidth } = React.useContext(GlassComboboxContext)
  const anchor = anchorProp ?? anchorRef

  return (
    <ComboboxPrimitive.Portal {...portalProps}>
      <ComboboxPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50 outline-none select-none"
        data-slot="glass-combobox-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <ComboboxPrimitive.Popup
          data-slot="glass-combobox-content"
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
            className={cn(
              "w-full rounded-3xl p-1.5 text-[15px]",
              GLASS_FALLBACK_POPUP,
              GLASS_READY_HANDOFF
            )}
          >
            <div className="w-full">{children}</div>
          </GlassSurface>
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

export function GlassComboboxList({
  className,
  ...props
}: ComboboxPrimitive.List.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.List
      data-slot="glass-combobox-list"
      className={cn(
        "flex max-h-[min(18rem,calc(var(--available-height)-1rem))] w-full flex-col overflow-y-auto rounded-[18px] outline-none",
        className
      )}
      {...props}
    />
  )
}

export type GlassComboboxItemProps = ComboboxPrimitive.Item.Props & {
  /** Queue index for staggered item reveal inside GlassComboboxContent. */
  index?: number
}

export function GlassComboboxItem({
  className,
  children,
  index = 0,
  style,
  ...props
}: GlassComboboxItemProps): React.ReactElement {
  const baseVars: React.CSSProperties & { "--glass-i"?: number } = {
    "--glass-i": index,
  }
  const resolvedStyle: ComboboxPrimitive.Item.Props["style"] =
    typeof style === "function"
      ? (state) => ({ ...baseVars, ...style(state) })
      : { ...baseVars, ...style }

  return (
    <ComboboxPrimitive.Item
      data-slot="glass-combobox-item"
      style={resolvedStyle}
      className={cn(
        "relative flex h-10 shrink-0 cursor-pointer items-center justify-between gap-2 rounded-2xl px-3.5 font-medium transition-colors duration-100 outline-none select-none",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
        "data-[highlighted]:bg-current/10",
        "data-[selected]:font-semibold",
        "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <ComboboxPrimitive.ItemIndicator className="pointer-events-none flex size-4 shrink-0 items-center justify-center">
        <CheckIcon aria-hidden="true" className="size-3.5" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

export function GlassComboboxGroup({
  className,
  ...props
}: ComboboxPrimitive.Group.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Group
      data-slot="glass-combobox-group"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

export function GlassComboboxGroupLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="glass-combobox-group-label"
      className={cn(
        "px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none",
        className
      )}
      {...props}
    />
  )
}

export function GlassComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Separator
      data-slot="glass-combobox-separator"
      className={cn(
        "mx-3.5 my-1 h-px shrink-0 bg-current/15 last:hidden",
        className
      )}
      {...props}
    />
  )
}

export function GlassComboboxEmpty({
  className,
  ...props
}: ComboboxPrimitive.Empty.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Empty
      data-slot="glass-combobox-empty"
      className={cn("text-center text-sm opacity-60 not-empty:py-4", className)}
      {...props}
    />
  )
}

export function GlassComboboxStatus({
  className,
  ...props
}: ComboboxPrimitive.Status.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Status
      data-slot="glass-combobox-status"
      className={cn(
        "px-3.5 py-2 text-xs font-medium opacity-60 empty:m-0 empty:p-0",
        className
      )}
      {...props}
    />
  )
}

export function GlassComboboxRow({
  className,
  ...props
}: ComboboxPrimitive.Row.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Row
      className={className}
      data-slot="glass-combobox-row"
      {...props}
    />
  )
}

export const GlassComboboxValue: typeof ComboboxPrimitive.Value =
  ComboboxPrimitive.Value

export const GlassComboboxCollection: typeof ComboboxPrimitive.Collection =
  ComboboxPrimitive.Collection

export const createGlassComboboxItems: typeof ComboboxPrimitive.createItems =
  ComboboxPrimitive.createItems

export const useGlassComboboxFilter: typeof ComboboxPrimitive.useFilter =
  ComboboxPrimitive.useFilter

export { ComboboxPrimitive, GlassComboboxContent as GlassComboboxPopup }
export default GlassCombobox

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import {
  GlassCombobox,
  GlassComboboxContent,
  GlassComboboxEmpty,
  GlassComboboxInput,
  GlassComboboxItem,
  GlassComboboxList,
} from "@/components/glass-combobox"

const items = [
  { value: "react", label: "React" },
  { value: "base-ui", label: "Base UI" },
  { value: "tailwind", label: "Tailwind CSS" },
]

export function FrameworkCombobox() {
  return (
    <GlassCombobox items={items}>
      <GlassComboboxInput placeholder="Search framework..." showClear />
      <GlassComboboxContent>
        <GlassComboboxEmpty>No framework found.</GlassComboboxEmpty>
        <GlassComboboxList>
          {(item, index) => (
            <GlassComboboxItem key={item.value} value={item} index={index}>
              {item.label}
            </GlassComboboxItem>
          )}
        </GlassComboboxList>
      </GlassComboboxContent>
    </GlassCombobox>
  )
}
```

---

## Features

- **Native `@base-ui/react/combobox` Accessibility**: Full keyboard navigation, live filtering, clear button, empty state, and multi-select chips.
- **Unified WebGL2 Glass Surface**: Real-time refraction, pointer-driven specular lighting, and graceful CSS frosted-glass fallback via `GlassSurface`.
- **Single & Multi-Select Chips**: Use `GlassComboboxInput` for single selection or `GlassComboboxChips` + `GlassComboboxChip` for multi-select tagging.
- **Staggered Item Reveal**: Filtered items cascade smoothly via `--glass-i`.

---

## API Reference

### GlassCombobox

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `matchWidth` | `boolean` | `true` | Match popup width to the anchor width. |
| `multiple` | `boolean` | `false` | Enables multi-select mode with chips. |
