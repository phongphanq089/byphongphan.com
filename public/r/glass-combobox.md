# Glass Combobox

> WebGL2 SDF liquid glass combobox built natively on @base-ui/react/combobox with live filtering, multi-select chips, and stretch/morph/grow opening physics.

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
"use client"

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

import {
  type GlassPopupFrom,
  type GlassPopupOpening,
  GlassPopupAnchor,
  GlassPopupContext,
  GlassPopupSurface,
  OVER_EDGE,
  useGlassPopup,
} from "./liquid-glass/glass-popup"

export type { GlassPopupFrom, GlassPopupOpening }
export type GlassComboboxOpening = GlassPopupOpening

export const GlassComboboxContext = React.createContext<{
  anchorRef: React.RefObject<Element | null> | null
  multiple: boolean
  opening: GlassPopupOpening
}>({
  anchorRef: null,
  multiple: false,
  opening: "stretch",
})

export type GlassComboboxProps<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
> = ComboboxPrimitive.Root.Props<Value, Multiple, Item> & {
  /** Opening physics preset: "stretch" (default), "morph", or "grow". */
  opening?: GlassPopupOpening
  /** With opening="morph", direction the surface arrives from. */
  from?: GlassPopupFrom
  /** Keep popup width aligned to the anchor width. @default true */
  matchWidth?: boolean
}

/**
 * Liquid Glass Combobox built natively on `@base-ui/react/combobox` and the
 * shared WebGL2 SDF liquid-glass engine (`liquid-glass/glass-popup`).
 */
export function GlassCombobox<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
>({
  opening = "stretch",
  from = "top",
  matchWidth = true,
  ...props
}: GlassComboboxProps<Value, Multiple, Item>): React.ReactElement {
  const anchorRef = React.useRef<Element | null>(null)
  const popup = useGlassPopup({ matchWidth, opening, from })

  return (
    <GlassComboboxContext.Provider
      value={{ anchorRef, multiple: !!props.multiple, opening }}
    >
      <GlassPopupContext.Provider value={popup}>
        <ComboboxPrimitive.Root data-slot="glass-combobox" {...props} />
      </GlassPopupContext.Provider>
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
  const popup = React.useContext(GlassPopupContext)

  return (
    <ComboboxPrimitive.InputGroup
      ref={anchorRef as React.Ref<HTMLDivElement> | null}
      data-slot="glass-combobox-input-group"
      data-glass-host=""
      data-size={size}
      className={cn(
        "relative flex w-full items-center gap-2 rounded-full border border-black/10 bg-white/60 px-4 font-medium text-neutral-900 outline-none select-none",
        "focus-within:ring-2 focus-within:ring-[#3291FF] focus-within:ring-offset-2",
        "has-disabled:cursor-not-allowed has-disabled:opacity-40",
        "data-[size=default]:h-11 data-[size=default]:text-[15px] data-[size=lg]:h-12 data-[size=lg]:text-[15px] data-[size=sm]:h-9 data-[size=sm]:px-3.5 data-[size=sm]:text-sm",
        "dark:border-white/15 dark:bg-white/10 dark:text-white",
        "data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
      )}
    >
      {popup && <GlassPopupAnchor popup={popup} />}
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
  const popup = React.useContext(GlassPopupContext)

  return (
    <ComboboxPrimitive.Chips
      data-slot="glass-combobox-chips"
      data-glass-host=""
      ref={anchorRef as React.Ref<HTMLDivElement> | null}
      className={cn(
        "relative flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-2xl border border-black/10 bg-white/60 px-3 py-2 text-[15px] text-neutral-900 outline-none select-none",
        "focus-within:ring-2 focus-within:ring-[#3291FF] focus-within:ring-offset-2",
        "has-disabled:cursor-not-allowed has-disabled:opacity-40",
        "dark:border-white/15 dark:bg-white/10 dark:text-white",
        "data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
        className
      )}
      {...props}
    >
      {popup && <GlassPopupAnchor popup={popup} />}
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
  /** Override the opening mode inherited from GlassCombobox. */
  opening?: GlassPopupOpening
}

export function GlassComboboxContent({
  className,
  children,
  side = "bottom",
  sideOffset,
  alignOffset = 0,
  align = "center",
  anchor: anchorProp,
  portalProps,
  opening: openingProp,
  ...props
}: GlassComboboxContentProps): React.ReactElement {
  const { anchorRef, opening: inheritedOpening } =
    React.useContext(GlassComboboxContext)
  const popup = React.useContext(GlassPopupContext)
  const opening = openingProp ?? inheritedOpening
  const anchor = anchorProp ?? anchorRef
  const resolvedSideOffset =
    sideOffset ?? (opening === "morph" ? 0 : opening === "grow" ? 8 : 12)

  return (
    <ComboboxPrimitive.Portal {...portalProps}>
      <ComboboxPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50 outline-none select-none"
        data-slot="glass-combobox-positioner"
        side={side}
        sideOffset={resolvedSideOffset}
      >
        <ComboboxPrimitive.Popup
          data-slot="glass-combobox-content"
          data-glass-popup=""
          data-glass-skip=""
          className={cn(
            "group/glass relative min-w-(--anchor-width) rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none",
            "data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
            opening === "morph" && OVER_EDGE,
            className
          )}
          {...props}
        >
          {popup && <GlassPopupSurface popup={popup} />}
          <GlassPopupContext.Provider value={null}>
            {children}
          </GlassPopupContext.Provider>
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
      data-glass-list=""
      className={cn(
        "flex max-h-[min(18rem,calc(var(--available-height)-1rem))] flex-col overflow-y-auto rounded-[18px] outline-none",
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
      data-glass-item=""
      style={resolvedStyle}
      className={cn(
        "relative flex h-10 shrink-0 cursor-pointer items-center justify-between gap-2 rounded-2xl px-3.5 font-medium outline-none select-none transition-colors duration-100",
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
      className={cn(
        "text-center text-sm opacity-60 not-empty:py-4",
        className
      )}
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

export {
  ComboboxPrimitive,
  GlassComboboxContent as GlassComboboxPopup,
}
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
    <GlassCombobox items={items} opening="stretch">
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
- **Three Opening Modes**: Supports `stretch` (default), `morph`, and `grow` via the shared `liquid-glass/glass-popup` WebGL2 SDF engine.
- **Single & Multi-Select Chips**: Use `GlassComboboxInput` for single selection or `GlassComboboxChips` + `GlassComboboxChip` for multi-select tagging.
- **Staggered Item Reveal**: Filtered items cascade smoothly via `--glass-i`.

---

## API Reference

### GlassCombobox

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `opening` | `"stretch" \| "morph" \| "grow"` | `"stretch"` | Opening transition preset. |
| `from` | `"top" \| "bottom"` | `"top"` | Direction the surface arrives from when `opening="morph"`. |
| `matchWidth` | `boolean` | `true` | Match popup width to the anchor width. |
| `multiple` | `boolean` | `false` | Enables multi-select mode with chips. |
