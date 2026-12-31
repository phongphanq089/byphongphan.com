# Glass Tabs

> WebGL2 SDF liquid glass tabs built natively on @base-ui/react/tabs with a sliding GlassLens active pill and underline variant.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/glass-tabs.json
```

  
    
      - Install required dependencies:
      ```bash
npm install @base-ui/react motion lucide-react
```

      - Copy and paste the component into your project:
      ```tsx
// animated/glass-tabs.tsx
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { motion } from "motion/react"
import * as React from "react"

import { cn } from "@/lib/utils"

import { GLASS_READY_HANDOFF, GLASS_SURFACE_CONTROL } from "./glass-presets"
import { GlassLens, GlassSurface } from "./glass-surface"

export type GlassTabsVariant = "default" | "underline"
export type GlassTabsSize = "sm" | "default" | "lg"

type GlassTabsContextValue = {
  value: unknown
  tabsId: string
  orientation: "horizontal" | "vertical"
  selectValue: (val: unknown) => void
}

type GlassTabsListContextValue = {
  variant: GlassTabsVariant
  size: GlassTabsSize
  highlightClassName?: string
  usesLens: boolean
}

const GlassTabsContext = React.createContext<GlassTabsContextValue | null>(null)
const GlassTabsListContext = React.createContext<GlassTabsListContextValue>({
  variant: "default",
  size: "default",
  usesLens: false,
})

export type GlassTabsProps = TabsPrimitive.Root.Props

/**
 * Liquid Glass Tabs built natively on `@base-ui/react/tabs` (COSS UI anatomy)
 * with a sliding WebGL2 `GlassLens` droplet that swells, refracts, and
 * magnifies tab items as it travels between selections.
 */
export function GlassTabs({
  className,
  orientation = "horizontal",
  value: controlledValue,
  defaultValue,
  onValueChange,
  ...props
}: GlassTabsProps): React.ReactElement {
  const tabsId = React.useId()
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)

  const isControlled = controlledValue !== undefined
  const currentValue = isControlled ? controlledValue : uncontrolledValue

  const handleValueChange: TabsPrimitive.Root.Props["onValueChange"] = (
    val,
    eventDetails
  ) => {
    if (!isControlled) {
      setUncontrolledValue(val)
    }
    onValueChange?.(val, eventDetails)
  }

  const selectValue = React.useCallback(
    (val: unknown) => {
      if (!isControlled) {
        setUncontrolledValue(val)
      }
      onValueChange?.(val, undefined as never)
    },
    [isControlled, onValueChange]
  )

  return (
    <GlassTabsContext.Provider
      value={{ value: currentValue, tabsId, orientation, selectValue }}
    >
      <TabsPrimitive.Root
        data-slot="glass-tabs"
        data-orientation={orientation}
        orientation={orientation}
        value={currentValue}
        onValueChange={handleValueChange}
        className={cn(
          "group/glass-tabs flex gap-3 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:flex-row",
          className
        )}
        {...props}
      />
    </GlassTabsContext.Provider>
  )
}

export type GlassTabsListProps = TabsPrimitive.List.Props & {
  variant?: GlassTabsVariant
  size?: GlassTabsSize
  /** Classes of the resting active pill; its background colour becomes the lens colour. */
  highlightClassName?: string
}

export function GlassTabsList({
  className,
  variant = "default",
  size = "default",
  highlightClassName = "bg-white shadow-xs dark:bg-neutral-700",
  children,
  ...props
}: GlassTabsListProps): React.ReactElement {
  const tabsContext = React.useContext(GlassTabsContext)
  const isVertical = tabsContext?.orientation === "vertical"
  const usesLens = variant === "default" && !isVertical

  const tabValues = React.useMemo(() => {
    const vals: unknown[] = []
    React.Children.forEach(children, (child) => {
      if (
        React.isValidElement<{ value?: unknown }>(child) &&
        child.props.value !== undefined
      ) {
        vals.push(child.props.value)
      }
    })
    return vals
  }, [children])

  const activeIdx = tabValues.indexOf(tabsContext?.value)
  const lensIndex = activeIdx >= 0 ? activeIdx : 0

  return (
    <GlassTabsListContext.Provider
      value={{ variant, size, highlightClassName, usesLens }}
    >
      <TabsPrimitive.List
        data-slot="glass-tabs-list"
        data-variant={variant}
        data-size={size}
        className={cn(
          "relative isolate inline-flex w-fit items-center select-none",
          isVertical ? "flex-col items-stretch" : "flex-row",
          variant === "default" &&
            !isVertical && [
              "gap-1 rounded-full p-1",
              "bg-black/[0.05] dark:bg-white/[0.08]",
            ],
          variant === "default" && isVertical && "rounded-2xl",
          variant === "underline" && [
            "gap-1 bg-transparent pb-1.5",
            isVertical
              ? "border-r border-black/12 pr-1.5 pb-0 dark:border-white/15"
              : "border-b border-black/12 dark:border-white/15",
          ],
          className
        )}
        {...props}
      >
        {usesLens ? (
          <GlassSurface
            bare
            intro={false}
            interactive
            borderRadius={variant === "default" ? 9999 : 8}
            className="inline-flex items-center"
          >
            <div className="relative flex items-center gap-1">{children}</div>
            <GlassLens
              control="tabs"
              value={lensIndex}
              onChange={(idx) => {
                const next = tabValues[Math.round(idx)]
                if (next !== undefined) tabsContext?.selectValue(next)
              }}
            />
          </GlassSurface>
        ) : variant === "default" ? (
          <GlassSurface
            {...GLASS_SURFACE_CONTROL}
            intro={false}
            interactive={false}
            borderRadius={16}
            shadow={0.35}
            className={cn(
              "flex w-full flex-col gap-1 rounded-2xl border border-black/10 bg-black/[0.05] p-1 backdrop-blur-md dark:border-white/15 dark:bg-white/[0.08]",
              GLASS_READY_HANDOFF
            )}
          >
            <div className="flex w-full flex-col gap-1">{children}</div>
          </GlassSurface>
        ) : (
          children
        )}
        {variant === "underline" && (
          <TabsPrimitive.Indicator
            data-slot="glass-tabs-underline-indicator"
            className={cn(
              "pointer-events-none absolute z-20 rounded-full bg-neutral-900 transition-[width,height,translate] duration-200 ease-out motion-reduce:transition-none dark:bg-white",
              isVertical
                ? "top-0 -right-px h-(--active-tab-height) w-0.5 translate-y-(--active-tab-top)"
                : "-bottom-px left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left)"
            )}
          />
        )}
      </TabsPrimitive.List>
    </GlassTabsListContext.Provider>
  )
}

const TAB_SIZE_CLASSES: Record<GlassTabsSize, string> = {
  sm: "h-7 px-3 text-xs [&_svg]:size-3.5",
  default: "h-8 px-3.5 text-[13px] [&_svg]:size-4",
  lg: "h-10 px-4 text-sm [&_svg]:size-4",
}

export type GlassTabsTabProps = TabsPrimitive.Tab.Props

export function GlassTabsTab({
  className,
  children,
  value,
  ...props
}: GlassTabsTabProps): React.ReactElement {
  const tabsContext = React.useContext(GlassTabsContext)
  const { variant, size, highlightClassName, usesLens } =
    React.useContext(GlassTabsListContext)

  const isActive = tabsContext?.value === value
  const isVertical = tabsContext?.orientation === "vertical"

  return (
    <TabsPrimitive.Tab
      data-slot="glass-tabs-tab"
      value={value}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none",
        isVertical && "w-full justify-start",
        variant === "default"
          ? isVertical
            ? "rounded-xl"
            : "rounded-full"
          : "rounded-lg",
        TAB_SIZE_CLASSES[size],
        isActive
          ? "text-neutral-950 dark:text-white"
          : cn(
              "text-neutral-700/80 hover:text-neutral-950 dark:text-white/65 dark:hover:text-white",
              variant === "underline" &&
                "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
            ),
        "focus-visible:ring-2 focus-visible:ring-[#3291FF]",
        "disabled:pointer-events-none disabled:opacity-40",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {isActive && !usesLens && variant === "default" && (
        <motion.span
          layoutId={`glass-tabs-pill-${tabsContext?.tabsId}`}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <GlassSurface
            {...GLASS_SURFACE_CONTROL}
            intro={false}
            interactive={false}
            width="100%"
            height="100%"
            borderRadius={12}
            frost={6}
            shadow={0.35}
            className={cn(
              "size-full rounded-xl border border-black/10 shadow-xs backdrop-blur-md dark:border-white/15",
              GLASS_READY_HANDOFF,
              highlightClassName
            )}
          />
        </motion.span>
      )}

      <span className="relative z-20 inline-flex items-center gap-1.5">
        {children}
      </span>
    </TabsPrimitive.Tab>
  )
}

export type GlassTabsPanelProps = TabsPrimitive.Panel.Props

export function GlassTabsPanel({
  className,
  children,
  ...props
}: GlassTabsPanelProps): React.ReactElement {
  return (
    <TabsPrimitive.Panel
      data-slot="glass-tabs-panel"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    >
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </TabsPrimitive.Panel>
  )
}

export {
  GlassTabsPanel as GlassTabsContent,
  GlassTabsTab as GlassTabsTrigger,
  TabsPrimitive,
}
export default GlassTabs

```

      - Update the import paths to match your project directory structure.
    

  

---

## Usage

```tsx
import {
  GlassTabs,
  GlassTabsList,
  GlassTabsPanel,
  GlassTabsTab,
} from "@/components/glass-tabs"
```

```tsx
export function SettingsTabs() {
  return (
    <GlassTabs defaultValue="tab-1">
      <GlassTabsList>
        <GlassTabsTab value="tab-1">Overview</GlassTabsTab>
        <GlassTabsTab value="tab-2">Security</GlassTabsTab>
        <GlassTabsTab value="tab-3">Alerts</GlassTabsTab>
      </GlassTabsList>
      <GlassTabsPanel value="tab-1">Overview content</GlassTabsPanel>
      <GlassTabsPanel value="tab-2">Security content</GlassTabsPanel>
      <GlassTabsPanel value="tab-3">Alerts content</GlassTabsPanel>
    </GlassTabs>
  )
}
```

---

## Features

- **COSS UI Tabs Anatomy on `@base-ui/react/tabs`**: Exposes `GlassTabs`, `GlassTabsList`, `GlassTabsTab` (`GlassTabsTrigger` alias), and `GlassTabsPanel` (`GlassTabsContent` alias) with full keyboard arrow navigation.
- **Liquid Glass Track + Spring Pill**: `variant="default"` renders a WebGL2 `GlassSurface` + `GlassLens` pill bar with a spring-animated specular active indicator; `variant="underline"` renders a crisp underline rail.
- **Horizontal & Vertical Orientations**: Switch seamlessly via `orientation="horizontal" | "vertical"`.

---

## API Reference

### GlassTabsList

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"default" \| "underline"` | `"default"` | Visual style of the tab list and indicator. |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | Height and padding scale for enclosed tabs. |
