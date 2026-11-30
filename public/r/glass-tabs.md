# Glass Tabs

> WebGL2 SDF liquid glass tabs built natively on @base-ui/react/tabs (following COSS UI's Tabs anatomy) with a spring-animated active pill and underline variant.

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
"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { motion } from "motion/react"
import * as React from "react"

import { cn } from "@/lib/utils"

import { GlassLens } from "./liquid-glass/glass-lens"

export type GlassTabsVariant = "default" | "underline"
export type GlassTabsSize = "sm" | "default" | "lg"

type GlassTabsContextValue = {
  value: unknown
  tabsId: string
  orientation: "horizontal" | "vertical"
}

type GlassTabsListContextValue = {
  variant: GlassTabsVariant
  size: GlassTabsSize
  highlightClassName?: string
}

const GlassTabsContext = React.createContext<GlassTabsContextValue | null>(null)
const GlassTabsListContext = React.createContext<GlassTabsListContextValue>({
  variant: "default",
  size: "default",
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

  return (
    <GlassTabsContext.Provider
      value={{ value: currentValue, tabsId, orientation }}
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
  const lensValue =
    typeof tabsContext?.value === "string" ||
    typeof tabsContext?.value === "number"
      ? tabsContext.value
      : null

  return (
    <GlassTabsListContext.Provider
      value={{ variant, size, highlightClassName }}
    >
      <TabsPrimitive.List
        data-slot="glass-tabs-list"
        data-variant={variant}
        data-size={size}
        data-glass-host=""
        className={cn(
          "relative isolate inline-flex w-fit items-center select-none",
          isVertical ? "flex-col items-stretch" : "flex-row",
          variant === "default" && [
            "gap-1 p-1",
            isVertical ? "rounded-2xl" : "rounded-full",
            "bg-black/[0.05] dark:bg-white/[0.08]",
          ],
          variant === "underline" && [
            "gap-1 bg-transparent pb-1.5",
            isVertical
              ? "border-r border-black/10 pr-1.5 pb-0 dark:border-white/15"
              : "border-b border-black/10 dark:border-white/15",
          ],
          className
        )}
        {...props}
      >
        <GlassLens value={lensValue} />
        {children}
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
  const { variant, size, highlightClassName } =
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
          ? "text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400"
          : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
        "focus-visible:ring-2 focus-visible:ring-[#3291FF]",
        "disabled:pointer-events-none disabled:opacity-40",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {isActive && (
        <span
          aria-hidden="true"
          data-glass-highlight=""
          className={cn(
            "absolute inset-0 [[data-glass-moving]_&]:opacity-0",
            variant === "default"
              ? cn(
                  isVertical ? "rounded-xl" : "rounded-full",
                  highlightClassName
                )
              : "rounded-lg bg-black/[0.06] dark:bg-white/[0.12]"
          )}
        />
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
- **Liquid Glass Track + Spring Pill**: `variant="default"` renders a WebGL2 `GlassLayer` pill bar with a spring-animated specular active indicator; `variant="underline"` renders a crisp underline rail.
- **Horizontal & Vertical Orientations**: Switch seamlessly via `orientation="horizontal" | "vertical"`.

---

## API Reference

### GlassTabsList

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"default" \| "underline"` | `"default"` | Visual style of the tab list and indicator. |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | Height and padding scale for enclosed tabs. |
