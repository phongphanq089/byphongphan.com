# Button

> Displays a button or a component that looks like a button with calibrated variants and sizes.

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/button.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install @base-ui/react class-variance-authority
```

      - Copy and paste the component into your project:
      ```tsx
// ui/button.tsx
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import * as ReactNamespace from "react"

import { cn } from "cn"
import { Spinner } from "./spinner"

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--button-radius,var(--radius-md))] border font-medium whitespace-nowrap transition-[background-color,border-color,box-shadow,color,transform,border-radius] duration-150 ease-out outline-none select-none",
    "text-base tracking-[-0.01em] sm:text-sm",
    "pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
    "active:not-aria-[haspopup]:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-64",
    "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
    "data-[loading-placement=center]:text-transparent data-loading:select-none",
    "[&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4",
  ],
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-[calc(--spacing(3)-1px)] sm:h-8",
        icon: "size-9 sm:size-8",
        "icon-lg": "size-10 sm:size-9",
        "icon-sm": "size-8 sm:size-7",
        "icon-xl":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs":
          "size-7 sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-4 sm:not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-[calc(--spacing(3.5)-1px)] sm:h-9",
        sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:h-7",
        xl: "h-11 px-[calc(--spacing(4)-1px)] text-lg sm:h-10 sm:text-base [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        xs: "h-7 gap-1 px-[calc(--spacing(2)-1px)] text-sm sm:h-6 sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
      },
      shape: {
        square: "[--button-radius:0px]",
        subtle: "[--button-radius:4px]",
        soft: "[--button-radius:8px]",
        rounded: "[--button-radius:12px]",
        pill: "[--button-radius:9999px]",
      },
      variant: {
        default: [
          "border-primary bg-primary text-primary-foreground",
          "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_1px_2px_0_rgba(0,0,0,0.12)]",
          "hover:bg-primary/90 data-pressed:bg-primary/90",
          "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_1px_2px_0_rgba(0,0,0,0.35)]",
          "*:data-[slot=button-loading-indicator]:text-primary-foreground",
          "[:disabled,:active,[data-pressed]]:shadow-none",
        ],
        destructive: [
          "border-destructive bg-destructive text-white",
          "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),0_1px_2px_0_rgba(0,0,0,0.14)]",
          "hover:bg-destructive/90 data-pressed:bg-destructive/90",
          "*:data-[slot=button-loading-indicator]:text-white",
          "[:disabled,:active,[data-pressed]]:shadow-none",
        ],
        "destructive-outline": [
          "border-destructive/30 bg-background text-destructive",
          "shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]",
          "hover:border-destructive/45 hover:bg-destructive/6 data-pressed:border-destructive/45 data-pressed:bg-destructive/8",
          "dark:border-destructive/35 dark:bg-card dark:shadow-[0_1px_2px_0_rgba(0,0,0,0.28)]",
          "dark:hover:border-destructive/50 dark:hover:bg-destructive/12",
          "*:data-[slot=button-loading-indicator]:text-destructive",
          "[:disabled,:active,[data-pressed]]:shadow-none",
        ],
        "destructive-soft": [
          "border-transparent bg-destructive/10 text-destructive",
          "hover:bg-destructive/16 data-pressed:bg-destructive/20",
          "dark:bg-destructive/15 dark:hover:bg-destructive/22 dark:data-pressed:bg-destructive/28",
          "*:data-[slot=button-loading-indicator]:text-destructive",
        ],
        "info-soft": [
          "border-transparent bg-[color-mix(in_oklab,var(--info,var(--primary))_10%,transparent)] text-[var(--info,var(--primary))]",
          "hover:bg-[color-mix(in_oklab,var(--info,var(--primary))_16%,transparent)] data-pressed:bg-[color-mix(in_oklab,var(--info,var(--primary))_20%,transparent)]",
          "dark:bg-[color-mix(in_oklab,var(--info,var(--primary))_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--info,var(--primary))_24%,transparent)]",
          "*:data-[slot=button-loading-indicator]:text-[var(--info,var(--primary))]",
        ],
        ghost: [
          "border-transparent bg-transparent text-foreground",
          "hover:bg-accent data-pressed:bg-accent",
          "active:not-aria-[haspopup]:translate-y-0",
          "*:data-[slot=button-loading-indicator]:text-foreground",
        ],
        link: [
          "border-transparent bg-transparent text-foreground underline-offset-4",
          "hover:underline data-pressed:underline",
          "active:not-aria-[haspopup]:translate-y-0",
          "*:data-[slot=button-loading-indicator]:text-foreground",
        ],
        outline: [
          "border-foreground/15 bg-background text-foreground",
          "shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]",
          "hover:border-foreground/25 hover:bg-muted/60 data-pressed:bg-muted",
          "aria-expanded:border-foreground/25 aria-expanded:bg-muted",
          "dark:border-white/15 dark:bg-card dark:shadow-[0_1px_2px_0_rgba(0,0,0,0.28)]",
          "dark:hover:border-white/25 dark:hover:bg-muted/60 dark:aria-expanded:bg-muted dark:data-pressed:bg-muted",
          "*:data-[slot=button-loading-indicator]:text-foreground",
          "[:disabled,:active,[data-pressed]]:shadow-none",
        ],
        secondary: [
          "border-transparent bg-secondary text-secondary-foreground",
          "hover:bg-secondary/90 data-pressed:bg-secondary/90",
          "[:active,[data-pressed]]:bg-secondary/80",
          "*:data-[slot=button-loading-indicator]:text-secondary-foreground",
        ],
      },
    },
    compoundVariants: [
      {
        shape: "rounded",
        size: ["xs", "icon-xs"],
        className: "[--button-radius:6px]",
      },
      {
        shape: "rounded",
        size: ["sm", "icon-sm"],
        className: "[--button-radius:8px]",
      },
      {
        shape: "soft",
        size: ["xs", "icon-xs"],
        className: "[--button-radius:6px]",
      },
      {
        shape: "pill",
        size: "xs",
        className: "px-[calc(--spacing(2.5)-1px)]",
      },
      {
        shape: "pill",
        size: "sm",
        className: "px-[calc(--spacing(3)-1px)]",
      },
      {
        shape: "pill",
        size: "default",
        className: "px-[calc(--spacing(4)-1px)]",
      },
      {
        shape: "pill",
        size: "lg",
        className: "px-[calc(--spacing(4.5)-1px)]",
      },
      {
        shape: "pill",
        size: "xl",
        className: "px-[calc(--spacing(5)-1px)]",
      },
    ],
  }
)

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"]
  size?: VariantProps<typeof buttonVariants>["size"]
  shape?: VariantProps<typeof buttonVariants>["shape"]
  loading?: boolean
  loadingPlacement?: "center" | "start"
  asChild?: boolean
}

export function Button({
  className,
  variant,
  size,
  shape,
  render,
  children,
  loading = false,
  loadingPlacement = "center",
  asChild = false,
  disabled: disabledProp,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled = Boolean(loading || disabledProp)
  const resolvedRender =
    render ??
    (asChild && ReactNamespace.isValidElement(children)
      ? (children as React.ReactElement)
      : undefined)
  const resolvedChildren =
    asChild && ReactNamespace.isValidElement(children)
      ? (children as React.ReactElement<{ children?: React.ReactNode }>).props
          .children
      : children

  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    resolvedRender ? undefined : "button"

  const defaultProps = {
    children: (
      <>
        {loading && loadingPlacement === "start" ? (
          <Spinner
            className="shrink-0"
            data-slot="button-loading-indicator"
          />
        ) : null}
        {resolvedChildren}
        {loading && loadingPlacement === "center" ? (
          <Spinner
            className="pointer-events-none absolute"
            data-slot="button-loading-indicator"
          />
        ) : null}
      </>
    ),
    className: cn(buttonVariants({ className, shape, size, variant })),
    "aria-busy": loading || undefined,
    "aria-disabled": loading || undefined,
    "data-loading": loading ? "" : undefined,
    "data-loading-placement": loading ? loadingPlacement : undefined,
    "data-shape": shape,
    "data-slot": "button",
    disabled: isDisabled,
    type: typeValue,
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render: resolvedRender,
  })
}

```

      - Update the import paths to match your project directory structure.
    
  

---

## Anatomy

```text
Button (Base UI ButtonPrimitive or Slot)
├── [data-icon="inline-start"] (Optional leading icon)
├── {children} (Label or icon content)
└── [data-icon="inline-end"] (Optional trailing icon)
```

---

## Usage

```tsx
import { Button } from "@/components/ui/button"
```

```tsx
export function ButtonExample() {
  return (
    <div className="flex items-center gap-2">
      <Button>Continue</Button>
      <Button variant="outline">Cancel</Button>
      <Button variant="destructive-soft" size="sm">
        Delete
      </Button>
    </div>
  )
}
```

### Shapes & Token Inheritance

`shape` is orthogonal to `variant` and `size`. You can set it per button or inherit `--button-radius` from a parent container so a single button set adapts to any surface:

```tsx
<div style={{ "--button-radius": "9999px" } as React.CSSProperties}>
  <Button variant="secondary">Keep Article</Button>
  <Button shape="square">Override</Button>
</div>
```

---

## API Reference

### Button

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"default" \| "outline" \| "secondary" \| "ghost" \| "destructive" \| "destructive-outline" \| "destructive-soft" \| "info-soft" \| "link"` | `"default"` | Visual style variant. |
| `size` | `"default" \| "xs" \| "sm" \| "lg" \| "xl" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg" \| "icon-xl"` | `"default"` | Button height, padding, and icon sizing. |
| `shape` | `"rounded" \| "square" \| "pill" \| "subtle" \| "soft"` | `undefined` | Orthogonal corner geometry token (`--button-radius`). Inherits from parent when omitted, falling back to `--radius-md`. |
| `loading` | `boolean` | `false` | Disables the button, sets `aria-busy`, and renders a `Spinner`. |
| `loadingPlacement` | `"center" \| "start"` | `"center"` | Places the loading `Spinner` centered (hiding text with zero layout shift) or inline before the label. |
| `render` | `React.ReactElement` | `undefined` | Polymorphic element to render via Base UI `useRender`. |
| `className` | `string` | `undefined` | Additional CSS classes for styling. |
