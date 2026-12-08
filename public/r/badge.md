# Badge

> A versatile, subtle badge component with calibrated proportions, translucent status tints, micro dots, and geometric contour variants.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/badge.json
```

  
    
      - Install the following dependencies:
      ```bash
npm install @base-ui/react class-variance-authority
```

      - Copy and paste the component into your project:
      ```tsx
// ui/badge.tsx
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "cn"

const badgeVariants = cva(
  [
    "group/badge inline-flex w-fit shrink-0 items-center justify-center align-middle",
    "border bg-clip-padding font-medium whitespace-nowrap tabular-nums antialiased outline-none select-none",
    "transition-[color,background-color,border-color,box-shadow] duration-150",
    "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40",
    "[a&]:cursor-pointer [button&]:cursor-pointer",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg]:opacity-85",
  ],
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-foreground text-background shadow-2xs dark:shadow-none [a&]:hover:bg-foreground/90 [button&]:hover:bg-foreground/90",
        soft:
          "border-transparent bg-primary/12 text-primary dark:bg-primary/15 [a&]:hover:bg-primary/20 [button&]:hover:bg-primary/20",
        surface:
          "border-primary/25 bg-primary/10 text-primary shadow-2xs dark:border-primary/30 dark:bg-primary/15 dark:shadow-none [a&]:hover:bg-primary/15 [button&]:hover:bg-primary/15",
        solid:
          "border-transparent bg-primary text-primary-foreground shadow-2xs dark:shadow-none [a&]:hover:bg-primary/90 [button&]:hover:bg-primary/90",
        secondary:
          "border-border/70 bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80 [button&]:hover:bg-secondary/80",
        outline:
          "border-border bg-background text-foreground shadow-2xs dark:bg-background/60 dark:shadow-none [a&]:hover:bg-muted/70 [button&]:hover:bg-muted/70",
        subtle:
          "border-border/50 bg-muted/75 text-foreground/80 dark:bg-muted/60 dark:text-muted-foreground [a&]:hover:bg-muted [a&]:hover:text-foreground [button&]:hover:bg-muted [button&]:hover:text-foreground",
        success:
          "border-emerald-600/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300 [a&]:hover:bg-emerald-500/15 [button&]:hover:bg-emerald-500/15",
        warning:
          "border-amber-600/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300 [a&]:hover:bg-amber-500/15 [button&]:hover:bg-amber-500/15",
        destructive:
          "border-destructive/25 bg-destructive/10 text-destructive dark:border-destructive/35 dark:bg-destructive/15 [a&]:hover:bg-destructive/15 [button&]:hover:bg-destructive/15",
        info: "border-sky-600/20 bg-sky-500/10 text-sky-700 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300 [a&]:hover:bg-sky-500/15 [button&]:hover:bg-sky-500/15",
        ghost:
          "border-transparent bg-transparent text-muted-foreground [a&]:hover:bg-muted/70 [a&]:hover:text-foreground [button&]:hover:bg-muted/70 [button&]:hover:text-foreground",
        link: "border-transparent bg-transparent text-primary underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-5 gap-1 px-1.5 text-[11px] leading-4 tracking-[0.01em] [&>svg]:size-3",
        sm: "h-5.5 gap-1 px-2 text-xs leading-4 tracking-normal [&>svg]:size-3",
        default:
          "h-6 gap-1.5 px-2.5 text-xs leading-4 tracking-[-0.005em] [&>svg]:size-3.5",
        lg: "h-7 gap-1.5 px-3 text-[13px] leading-5 tracking-[-0.005em] [&>svg]:size-3.5",
      },
      shape: {
        pill: "rounded-full",
        rounded: "rounded-md",
        square: "rounded-[4px]",
      },
    },
    compoundVariants: [
      {
        size: "xs",
        shape: "rounded",
        className: "rounded-[4px]",
      },
      {
        size: "xs",
        shape: "square",
        className: "rounded-[3px]",
      },
      {
        size: "default",
        shape: "rounded",
        className: "px-2",
      },
      {
        size: "default",
        shape: "square",
        className: "px-2",
      },
      {
        size: "lg",
        shape: "rounded",
        className: "px-2.5",
      },
      {
        size: "lg",
        shape: "square",
        className: "px-2.5",
      },
      {
        variant: "link",
        className: "px-0",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "pill",
    },
  }
)

export interface BadgeProps
  extends
    useRender.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {}

function Badge({
  className,
  variant = "default",
  size = "default",
  shape = "pill",
  render,
  ...props
}: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, size, shape }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
      size,
      shape,
    },
  })
}

export interface BadgeDotProps extends React.ComponentProps<"span"> {
  pulse?: boolean
}

function BadgeDot({ className, pulse = false, ...props }: BadgeDotProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="badge-dot"
      className={cn(
        "relative inline-flex size-1.5 shrink-0 items-center justify-center",
        className
      )}
      {...props}
    >
      {pulse && (
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60 motion-reduce:hidden" />
      )}
      <span className="relative inline-flex size-full rounded-full bg-current" />
    </span>
  )
}

export { Badge, BadgeDot, badgeVariants }

```

      - Update the import paths to match your project directory structure.
    

  

---

## Anatomy

```text
Badge (Base UI useRender span with micro-proportions)
├── <BadgeDot pulse? /> (Optional status indicator with ping animation)
├── <Icon /> (Optional inline SVG icon auto-scaled to 12px/14px)
└── {children} (Text label with tracking and crisp contrast)
```

---

## Usage

```tsx
import { Badge, BadgeDot } from "@/components/ui/badge"
```

```tsx
export function StatusShowcase() {
  return (
    <div className="flex items-center gap-2">
      <Badge variant="success">
        <BadgeDot pulse />
        Live System
      </Badge>

      <Badge variant="secondary" shape="rounded">
        v3.2.0
      </Badge>

      <Badge variant="outline">
        Preview
      </Badge>
    </div>
  )
}
```

---

## Features

- **Translucent Micro Tints**: Subtle opacity backgrounds (`bg-emerald-500/10`, `bg-secondary/60`, `bg-muted/40`) that look clean and sophisticated instead of visually aggressive solid blocks.
- **Pulsing Dot Indicators**: Built-in `<BadgeDot pulse />` component that automatically inherits the parent badge's semantic color.
- **Geometric Contours**: Three shapes tailored for distinct UI contexts:
  - `pill`: Classic smooth pill (`rounded-full`).
  - `rounded`: Linear / Raycast modern developer rectangular tag (`rounded-md`).
  - `square`: Technical specification micro stamp (`rounded-xs`).
- **Flexible Sizes**: Micro tags `xs` (18px) for compact data tables, `sm` (20px), standard `default` (24px), up to prominent `lg` (28px).
- **Polymorphic Rendering**: Built on `@base-ui/react/use-render`, easily render as links (`render={<a href="..." />}`) without invalid HTML nesting.

---

## API Reference

### Badge

| Prop        | Type                                                                                                        | Default     | Description                                                          |
| :---------- | :---------------------------------------------------------------------------------------------------------- | :---------- | :------------------------------------------------------------------- |
| `variant`   | `"default" \| "secondary" \| "outline" \| "subtle" \| "success" \| "warning" \| "destructive" \| "info" \| "ghost" \| "link"` | `"default"` | Visual style and semantic color mood.                                |
| `size`      | `"xs" \| "sm" \| "default" \| "lg"`                                                                         | `"default"` | Height and padding scale (18px, 20px, 24px, 28px).                   |
| `shape`     | `"pill" \| "rounded" \| "square"`                                                                           | `"pill"`    | Geometric border radius profile.                                     |
| `render`    | `React.ReactElement`                                                                                        | `undefined` | Polymorphic element to render (e.g. `<a />`, `<button />`).         |
| `className` | `string`                                                                                                    | `undefined` | Additional CSS classes for styling.                                  |

### BadgeDot

| Prop        | Type      | Default | Description                                                          |
| :---------- | :-------- | :------ | :------------------------------------------------------------------- |
| `pulse`     | `boolean` | `false` | When true, renders an animated ping beacon radiating from the dot.   |
| `className` | `string`  | `undefined` | Additional CSS classes for styling.                              |
