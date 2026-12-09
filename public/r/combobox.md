# Combobox

> Searchable autocomplete input and multi-select chips powered by Base UI with grouped options and clear actions.

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/combobox.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install @base-ui/react lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// ui/combobox.tsx
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { ChevronsUpDownIcon, XIcon } from "lucide-react"
import * as React from "react"
import { cn } from "cn"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Drawer, DrawerHeader, DrawerPopup, DrawerTitle } from "./drawer"
import { Input } from "./input"
import { ScrollArea } from "./scroll-area"

export const ComboboxContext: React.Context<{
  chipsRef: React.RefObject<Element | null> | null
  multiple: boolean
  isDrawerMode: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  drawerTitle?: React.ReactNode
}> = React.createContext<{
  chipsRef: React.RefObject<Element | null> | null
  multiple: boolean
  isDrawerMode: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  drawerTitle?: React.ReactNode
}>({
  chipsRef: null,
  multiple: false,
  isDrawerMode: false,
  open: false,
  onOpenChange: () => {},
})

export function Combobox<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
>({
  mobileDrawer = false,
  drawerTitle,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComboboxPrimitive.Root.Props<Value, Multiple, Item> & {
  /** Renders the popup as a bottom Drawer on mobile (`< 640px`) viewports. */
  mobileDrawer?: boolean
  /** Optional heading rendered inside the mobile Drawer header. */
  drawerTitle?: React.ReactNode
}): React.ReactElement {
  const chipsRef = React.useRef<Element | null>(null)
  const isMobile = useMediaQuery("max-sm")
  const isDrawerMode = mobileDrawer && isMobile

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (
      nextOpen: boolean,
      eventDetails?: Parameters<
        NonNullable<
          ComboboxPrimitive.Root.Props<Value, Multiple, Item>["onOpenChange"]
        >
      >[1]
    ) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen)
      }
      if (eventDetails !== undefined) {
        onOpenChange?.(nextOpen, eventDetails)
      }
    },
    [isControlled, onOpenChange]
  )

  const handleDrawerOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen)
      }
    },
    [isControlled]
  )

  return (
    <ComboboxContext.Provider
      value={{
        chipsRef,
        multiple: !!props.multiple,
        isDrawerMode,
        open,
        onOpenChange: handleDrawerOpenChange,
        drawerTitle,
      }}
    >
      <ComboboxPrimitive.Root
        open={open}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </ComboboxContext.Provider>
  )
}

export function ComboboxChipsInput({
  className,
  size,
  ...props
}: Omit<ComboboxPrimitive.Input.Props, "size"> & {
  size?: "sm" | "default" | "lg" | number
  ref?: React.Ref<HTMLInputElement>
}): React.ReactElement {
  const sizeValue = (size ?? "default") as "sm" | "default" | "lg" | number

  return (
    <ComboboxPrimitive.Input
      className={cn(
        "min-w-12 flex-1 text-base text-foreground outline-none sm:text-sm [[data-slot=combobox-chip]+&]:ps-0.5",
        sizeValue === "sm" ? "ps-1.5" : "ps-2",
        className
      )}
      data-size={typeof sizeValue === "string" ? sizeValue : undefined}
      data-slot="combobox-chips-input"
      size={typeof sizeValue === "number" ? sizeValue : undefined}
      {...props}
    />
  )
}

export function ComboboxInput({
  className,
  showTrigger = true,
  showClear = false,
  startAddon,
  size,
  triggerProps,
  clearProps,
  ...props
}: Omit<ComboboxPrimitive.Input.Props, "size"> & {
  showTrigger?: boolean
  showClear?: boolean
  startAddon?: React.ReactNode
  size?: "sm" | "default" | "lg" | number
  ref?: React.Ref<HTMLInputElement>
  triggerProps?: ComboboxPrimitive.Trigger.Props
  clearProps?: ComboboxPrimitive.Clear.Props
}): React.ReactElement {
  const sizeValue = (size ?? "default") as "sm" | "default" | "lg" | number

  return (
    <ComboboxPrimitive.InputGroup
      className="relative w-full text-foreground not-has-[>*.w-full]:w-fit has-disabled:opacity-64"
      data-slot="combobox-input-group"
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg]:-mx-0.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4"
          data-slot="combobox-start-addon"
        >
          {startAddon}
        </div>
      )}
      <ComboboxPrimitive.Input
        className={cn(
          startAddon &&
            "*:data-[slot=combobox-input]:ps-[calc(--spacing(8.5)-1px)] data-[size=sm]:*:data-[slot=combobox-input]:ps-[calc(--spacing(7.5)-1px)] sm:*:data-[slot=combobox-input]:ps-[calc(--spacing(8)-1px)] sm:data-[size=sm]:*:data-[slot=combobox-input]:ps-[calc(--spacing(7)-1px)]",
          sizeValue === "sm"
            ? "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:*:data-[slot=combobox-input]:pe-6.5"
            : "has-[+[data-slot=combobox-trigger],+[data-slot=combobox-clear]]:*:data-[slot=combobox-input]:pe-7",
          className
        )}
        data-slot="combobox-input"
        render={
          <Input
            className="has-disabled:opacity-100"
            nativeInput
            size={sizeValue}
          />
        }
        {...props}
      />
      {showTrigger && (
        <ComboboxTrigger
          className={cn(
            "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 transition-opacity outline-none hover:opacity-100 has-[+[data-slot=combobox-clear]]:hidden sm:size-7 pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4",
            sizeValue === "sm" ? "end-0" : "end-0.5"
          )}
          {...triggerProps}
        >
          <ComboboxPrimitive.Icon data-slot="combobox-icon">
            <ChevronsUpDownIcon />
          </ComboboxPrimitive.Icon>
        </ComboboxTrigger>
      )}
      {showClear && (
        <ComboboxClear
          className={cn(
            "absolute top-1/2 inline-flex size-8 shrink-0 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-transparent opacity-80 transition-opacity outline-none hover:opacity-100 has-[+[data-slot=combobox-clear]]:hidden sm:size-7 pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4",
            sizeValue === "sm" ? "end-0" : "end-0.5"
          )}
          {...clearProps}
        >
          <XIcon />
        </ComboboxClear>
      )}
    </ComboboxPrimitive.InputGroup>
  )
}

export function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Trigger
      className={className}
      data-slot="combobox-trigger"
      {...props}
    >
      {children}
    </ComboboxPrimitive.Trigger>
  )
}

export function ComboboxPopup({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  align = "start",
  anchor: anchorProp,
  portalProps,
  ...props
}: ComboboxPrimitive.Popup.Props & {
  align?: ComboboxPrimitive.Positioner.Props["align"]
  sideOffset?: ComboboxPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: ComboboxPrimitive.Positioner.Props["alignOffset"]
  side?: ComboboxPrimitive.Positioner.Props["side"]
  anchor?: ComboboxPrimitive.Positioner.Props["anchor"]
  portalProps?: ComboboxPrimitive.Portal.Props
}): React.ReactElement {
  const { chipsRef, isDrawerMode, open, onOpenChange, drawerTitle } =
    React.useContext(ComboboxContext)
  const anchor = anchorProp ?? chipsRef

  if (isDrawerMode) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} position="bottom">
        <DrawerPopup showBar className={cn("max-h-[80dvh]", className)}>
          {drawerTitle ? (
            <DrawerHeader className="pb-2">
              <DrawerTitle>{drawerTitle}</DrawerTitle>
            </DrawerHeader>
          ) : null}
          <div className="flex min-h-0 flex-1 flex-col px-2 pt-1 pb-4">
            {children}
          </div>
        </DrawerPopup>
      </Drawer>
    )
  }

  return (
    <ComboboxPrimitive.Portal {...portalProps}>
      <ComboboxPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 select-none"
        data-slot="combobox-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <span
          className={cn(
            "relative flex max-h-full max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) rounded-lg border border-foreground/15 bg-popover shadow-lg dark:border-white/15",
            className
          )}
        >
          <ComboboxPrimitive.Popup
            className="flex max-h-[min(var(--available-height),23rem)] flex-1 origin-(--transform-origin) flex-col text-foreground transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0"
            data-slot="combobox-popup"
            {...props}
          >
            {children}
          </ComboboxPrimitive.Popup>
        </span>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

export function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Item
      className={cn(
        "grid min-h-7.5 cursor-default grid-cols-[1rem_minmax(0,1fr)] items-center gap-2 rounded-md py-1 ps-2 pe-3 text-sm outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      data-slot="combobox-item"
      {...props}
    >
      <ComboboxPrimitive.ItemIndicator className="col-start-1">
        <svg
          aria-hidden="true"
          fill="none"
          height="24"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
        </svg>
      </ComboboxPrimitive.ItemIndicator>
      <div className="col-start-2 flex min-w-0 items-center gap-2 truncate">
        {children}
      </div>
    </ComboboxPrimitive.Item>
  )
}

export function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Separator
      className={cn("mx-2 my-1 h-px bg-border last:hidden", className)}
      data-slot="combobox-separator"
      {...props}
    />
  )
}

export function ComboboxGroup({
  className,
  ...props
}: ComboboxPrimitive.Group.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Group
      className={cn("[[role=group]+&]:mt-1.5", className)}
      data-slot="combobox-group"
      {...props}
    />
  )
}

export function ComboboxGroupLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.GroupLabel
      className={cn(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
        className
      )}
      data-slot="combobox-group-label"
      {...props}
    />
  )
}

export function ComboboxEmpty({
  className,
  ...props
}: ComboboxPrimitive.Empty.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Empty
      className={cn(
        "text-center text-base text-muted-foreground not-empty:p-2 sm:text-sm",
        className
      )}
      data-slot="combobox-empty"
      {...props}
    />
  )
}

export function ComboboxRow({
  className,
  ...props
}: ComboboxPrimitive.Row.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Row
      className={className}
      data-slot="combobox-row"
      {...props}
    />
  )
}

export const ComboboxValue: typeof ComboboxPrimitive.Value =
  ComboboxPrimitive.Value

export function ComboboxList({
  className,
  ...props
}: ComboboxPrimitive.List.Props): React.ReactElement {
  return (
    <ScrollArea overscrollContain scrollbarGutter scrollFade>
      <ComboboxPrimitive.List
        className={cn(
          "not-empty:scroll-py-1 not-empty:px-1 not-empty:py-1 in-data-has-overflow-y:pe-3",
          className
        )}
        data-slot="combobox-list"
        {...props}
      />
    </ScrollArea>
  )
}

export function ComboboxClear({
  className,
  ...props
}: ComboboxPrimitive.Clear.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Clear
      className={className}
      data-slot="combobox-clear"
      {...props}
    />
  )
}

export function ComboboxStatus({
  className,
  ...props
}: ComboboxPrimitive.Status.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Status
      className={cn(
        "px-3 py-2 text-xs font-medium text-muted-foreground empty:m-0 empty:p-0",
        className
      )}
      data-slot="combobox-status"
      {...props}
    />
  )
}

export const ComboboxCollection: typeof ComboboxPrimitive.Collection =
  ComboboxPrimitive.Collection

export function ComboboxChips({
  className,
  children,
  startAddon,
  ...props
}: ComboboxPrimitive.Chips.Props & {
  startAddon?: React.ReactNode
}): React.ReactElement {
  const { chipsRef } = React.useContext(ComboboxContext)

  return (
    <ComboboxPrimitive.Chips
      className={cn(
        "relative inline-flex min-h-9 w-full flex-wrap items-center gap-1 rounded-lg border border-foreground/15 bg-background p-1 text-sm shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-[border-color,box-shadow] outline-none *:min-h-6.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 has-disabled:pointer-events-none has-disabled:bg-muted has-disabled:opacity-64 has-aria-invalid:border-destructive focus-within:has-aria-invalid:border-destructive focus-within:has-aria-invalid:ring-destructive/20 has-data-[size=lg]:min-h-10 has-data-[size=lg]:*:min-h-7.5 has-data-[size=sm]:min-h-8 has-data-[size=sm]:*:min-h-5.5 sm:min-h-8 sm:*:min-h-6 sm:has-data-[size=lg]:min-h-9 sm:has-data-[size=lg]:*:min-h-7 sm:has-data-[size=sm]:min-h-7 sm:has-data-[size=sm]:*:min-h-5 dark:border-white/15 dark:bg-card dark:shadow-[0_1px_2px_0_rgba(0,0,0,0.28)]",
        className
      )}
      data-slot="combobox-chips"
      ref={chipsRef as React.Ref<HTMLDivElement> | null}
      {...props}
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center ps-2 opacity-80 has-[+[data-slot=combobox-chip]]:pe-2 has-[~[data-size=sm]]:ps-1.5 has-[~[data-size=sm]]:has-[+[data-slot=combobox-chip]]:pe-1.5 [&_svg]:pointer-events-none [&_svg]:-ms-0.5 [&_svg]:-me-1.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4"
          data-slot="combobox-start-addon"
        >
          {startAddon}
        </div>
      )}
      {children}
    </ComboboxPrimitive.Chips>
  )
}

export function ComboboxChip({
  children,
  removeProps,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  removeProps?: ComboboxPrimitive.ChipRemove.Props
}): React.ReactElement {
  return (
    <ComboboxPrimitive.Chip
      className="flex items-center gap-0.5 rounded-md border border-border/70 bg-muted ps-2 text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted/80 [&_svg:not([class*='size-'])]:size-3.5"
      data-slot="combobox-chip"
      {...props}
    >
      {children}
      <ComboboxChipRemove {...removeProps} />
    </ComboboxPrimitive.Chip>
  )
}

export function ComboboxChipRemove(
  props: ComboboxPrimitive.ChipRemove.Props
): React.ReactElement {
  return (
    <ComboboxPrimitive.ChipRemove
      className="h-full shrink-0 cursor-pointer px-1.5 opacity-80 hover:opacity-100 [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
      data-slot="combobox-chip-remove"
      {...props}
    >
      <XIcon />
    </ComboboxPrimitive.ChipRemove>
  )
}

export const createComboboxItems: typeof ComboboxPrimitive.createItems =
  ComboboxPrimitive.createItems

export const useComboboxFilter: typeof ComboboxPrimitive.useFilter =
  ComboboxPrimitive.useFilter

export { ComboboxPrimitive }

```

      - Update the import paths to match your project directory structure.
    
  

---

## Anatomy

```text
Combobox (Base UI Combobox.Root)
├── ComboboxInput (Input + Trigger + Clear + startAddon)
│   └── OR ComboboxChips (ComboboxValue + ComboboxChip + ComboboxChipsInput)
└── ComboboxPopup (Portal + Positioner + Popup)
    ├── ComboboxEmpty
    └── ComboboxList (ScrollArea)
        └── ComboboxGroup / ComboboxItem / ComboboxSeparator
```

---

## Usage

```tsx
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/components/ui/combobox"

const frameworks = [
  { label: "React 19", value: "react" },
  { label: "TanStack Start", value: "tanstack" },
  { label: "Next.js 15", value: "nextjs" },
]
```

```tsx
export function ComboboxExample() {
  return (
    <Combobox items={frameworks}>
      <ComboboxInput placeholder="Search frameworks..." showClear />
      <ComboboxPopup>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  )
}
```

---

## API Reference

### Combobox

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `mobileDrawer` | `boolean` | `false` | Renders the popup as a bottom `Drawer` on mobile (`< 640px`) viewports via `useMediaQuery`. |
| `drawerTitle` | `React.ReactNode` | `undefined` | Optional heading rendered inside the mobile `DrawerHeader`. |

### ComboboxInput

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `size` | `"sm" \| "default" \| "lg" \| number` | `"default"` | Visual height preset matching `Input`. |
| `showTrigger` | `boolean` | `true` | Displays the dropdown chevron trigger button. |
| `showClear` | `boolean` | `false` | Displays a clear button when a value is selected. |
| `startAddon` | `React.ReactNode` | `undefined` | Optional leading icon or addon element inside the input. |
