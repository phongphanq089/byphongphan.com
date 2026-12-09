# Tabs

> A set of layered sections of content — known as tab panels — that are displayed one at a time.

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/tabs.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install @base-ui/react class-variance-authority
```

      - Copy and paste the component into your project:
      ```tsx
// ui/tabs.tsx
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import * as React from "react"

import { cn } from "cn"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-sm p-[3px] text-muted-foreground group-data-horizontal/tabs:h-9 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
  {
    variants: {
      variant: {
        default:
          "border border-border/40 bg-muted/80 shadow-xs backdrop-blur-xs",
        line: "gap-2 rounded-none border-b border-border/50 bg-transparent p-0 group-data-vertical/tabs:border-r group-data-vertical/tabs:border-b-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  const resolvedVariant = variant ?? "default"

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={resolvedVariant}
      className={cn(tabsListVariants({ variant: resolvedVariant }), className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={cn(
          "pointer-events-none absolute z-0 transition-[top,left,width,height] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          resolvedVariant === "default"
            ? "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-sm border border-black/5 bg-background shadow-xs dark:border-white/10 dark:bg-input/60"
            : "rounded-sm bg-primary group-data-horizontal/tabs:bottom-0 group-data-horizontal/tabs:left-(--active-tab-left) group-data-horizontal/tabs:h-[2px] group-data-horizontal/tabs:w-(--active-tab-width) group-data-vertical/tabs:top-(--active-tab-top) group-data-vertical/tabs:right-0 group-data-vertical/tabs:h-(--active-tab-height) group-data-vertical/tabs:w-[2px]"
        )}
      />
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  children,
  value,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tab>) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        // Base Layout & Typography
        "relative z-10 inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium whitespace-nowrap select-none",
        "group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start",

        // Text Colors & State
        "text-muted-foreground transition-colors duration-150 hover:text-foreground",
        "data-[selected]:text-foreground",

        // Focus & Disabled
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-50",

        // Icon Rules
        "has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",

        className
      )}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-1.5">
        {children}
      </span>
    </TabsPrimitive.Tab>
  )
}

function TabsContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Panel>) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "flex-1 animate-in text-sm duration-200 ease-out fade-in-0 outline-none slide-in-from-bottom-1",
        className
      )}
      {...props}
    >
      {children}
    </TabsPrimitive.Panel>
  )
}

export { Tabs, TabsContent, TabsList, tabsListVariants, TabsTrigger }

```

      - Update the import paths to match your project directory structure.
    
  

---

## Anatomy

```text
Tabs (Base UI Tabs.Root with Motion layoutId context)
├── TabsList (variant: "default" | "line")
│   └── TabsTrigger (Animated pill or underline indicator)
└── TabsContent (Fade/slide panel transition)
```

---

## Usage

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
```

```tsx
export function TabsExample() {
  return (
    <Tabs defaultValue="account">
      
      Account settings content.
      Password settings content.
    </Tabs>
  )
}
```

---

## API Reference

### Tabs

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Layout orientation of the tab list and panels. |
| `defaultValue` | `string` | `undefined` | Initial active tab value for uncontrolled usage. |
| `value` | `string` | `undefined` | Controlled active tab value. |

### TabsList

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"default" \| "line"` | `"default"` | Pill background or animated underline indicator. |
