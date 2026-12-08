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
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "cn"
import { Slot } from "./slot"

const solidDisabled = [
  "disabled:bg-none disabled:bg-muted disabled:border-border",
  "disabled:text-[color-mix(in_oklch,var(--foreground)_42%,var(--background))]",
  "disabled:shadow-none disabled:[text-shadow:none]",
]

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding",
    "text-sm font-medium tracking-[-0.01em] whitespace-nowrap outline-none select-none",
    "transition-[transform,box-shadow,background-color,border-color,color] duration-100 ease-out",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "active:not-aria-[haspopup]:translate-y-px",
    "disabled:pointer-events-none disabled:shadow-none",
    "aria-invalid:border-destructive aria-invalid:outline-2 aria-invalid:outline-offset-1 aria-invalid:outline-destructive",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          "text-primary-foreground",
          "border-[color-mix(in_oklch,var(--primary),black_16%)]",
          "bg-[linear-gradient(180deg,color-mix(in_oklch,var(--primary),white_7%)_0%,var(--primary)_100%)]",
          "shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--primary),white_18%),inset_0_-1px_0_0_color-mix(in_oklch,var(--primary),black_18%),0_1px_0_0_color-mix(in_oklch,var(--primary),black_26%)]",
          "hover:bg-[linear-gradient(180deg,color-mix(in_oklch,var(--primary),white_12%)_0%,color-mix(in_oklch,var(--primary),white_4%)_100%)]",
          "hover:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--primary),white_24%),inset_0_-1px_0_0_color-mix(in_oklch,var(--primary),black_16%),0_1px_0_0_color-mix(in_oklch,var(--primary),black_28%)]",
          "active:not-aria-[haspopup]:bg-[color-mix(in_oklch,var(--primary),black_6%)] active:not-aria-[haspopup]:bg-none",
          "active:not-aria-[haspopup]:shadow-[inset_0_1.5px_0_0_color-mix(in_oklch,var(--primary),black_24%)]",
          // Dark mode (thích ứng tốt cả khi --primary sáng hoặc màu brand)
          "dark:border-[color-mix(in_oklch,var(--primary),black_18%)]",
          "dark:bg-[linear-gradient(180deg,color-mix(in_oklch,var(--primary),white_4%)_0%,color-mix(in_oklch,var(--primary),black_4%)_100%)]",
          "dark:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--primary),white_24%),inset_0_-1px_0_0_color-mix(in_oklch,var(--primary),black_16%),0_1px_0_0_black]",
          "dark:active:not-aria-[haspopup]:shadow-[inset_0_1.5px_0_0_color-mix(in_oklch,var(--primary),black_24%)]",
          ...solidDisabled,
        ],

        outline: [
          "text-foreground",
          "border-[color-mix(in_oklch,var(--border),var(--foreground)_12%)]",
          "bg-[linear-gradient(180deg,var(--background)_0%,color-mix(in_oklch,var(--background),var(--foreground)_2.5%)_100%)]",
          "shadow-[inset_0_1px_0_0_white,inset_0_-1px_0_0_color-mix(in_oklch,var(--border),var(--foreground)_6%),0_1px_0_0_color-mix(in_oklch,var(--border),var(--foreground)_12%)]",
          "hover:border-[color-mix(in_oklch,var(--border),var(--foreground)_20%)]",
          "hover:bg-[linear-gradient(180deg,var(--background)_0%,color-mix(in_oklch,var(--background),var(--foreground)_5%)_100%)]",
          "active:not-aria-[haspopup]:bg-muted active:not-aria-[haspopup]:bg-none",
          "active:not-aria-[haspopup]:shadow-[inset_0_1.5px_0_0_color-mix(in_oklch,var(--border),var(--foreground)_12%)]",
          "aria-expanded:bg-muted aria-expanded:bg-none aria-expanded:shadow-[inset_0_1.5px_0_0_color-mix(in_oklch,var(--border),var(--foreground)_12%)]",
          // Dark mode
          "dark:border-[color-mix(in_oklch,var(--input),white_12%)]",
          "dark:bg-[linear-gradient(180deg,color-mix(in_oklch,var(--background),white_7%)_0%,color-mix(in_oklch,var(--background),white_3.5%)_100%)]",
          "dark:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--background),white_13%),inset_0_-1px_0_0_color-mix(in_oklch,var(--background),black_32%),0_1px_0_0_black]",
          "dark:hover:border-[color-mix(in_oklch,var(--input),white_18%)]",
          "dark:hover:bg-[linear-gradient(180deg,color-mix(in_oklch,var(--background),white_10%)_0%,color-mix(in_oklch,var(--background),white_6%)_100%)]",
          "dark:active:not-aria-[haspopup]:bg-[color-mix(in_oklch,var(--background),white_2.5%)] dark:active:not-aria-[haspopup]:shadow-[inset_0_1.5px_0_0_black]",
          "dark:aria-expanded:bg-[color-mix(in_oklch,var(--background),white_2.5%)] dark:aria-expanded:shadow-[inset_0_1.5px_0_0_black]",
          ...solidDisabled,
        ],

        secondary: [
          "text-secondary-foreground",
          "border-[color-mix(in_oklch,var(--secondary),var(--foreground)_13%)]",
          "bg-[linear-gradient(180deg,color-mix(in_oklch,var(--secondary),white_4%)_0%,color-mix(in_oklch,var(--secondary),black_2.5%)_100%)]",
          "shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--secondary),white_65%),inset_0_-1px_0_0_color-mix(in_oklch,var(--secondary),black_8%),0_1px_0_0_color-mix(in_oklch,var(--secondary),black_14%)]",
          "hover:border-[color-mix(in_oklch,var(--secondary),var(--foreground)_20%)]",
          "hover:bg-[linear-gradient(180deg,var(--secondary)_0%,color-mix(in_oklch,var(--secondary),var(--foreground)_6%)_100%)]",
          "active:not-aria-[haspopup]:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_7%)] active:not-aria-[haspopup]:bg-none",
          "active:not-aria-[haspopup]:shadow-[inset_0_1.5px_0_0_color-mix(in_oklch,var(--secondary),black_14%)]",
          "aria-expanded:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_7%)] aria-expanded:bg-none",
          "dark:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--secondary),white_12%),inset_0_-1px_0_0_color-mix(in_oklch,var(--secondary),black_28%),0_1px_0_0_black]",
          "dark:active:not-aria-[haspopup]:shadow-[inset_0_1.5px_0_0_black]",
          ...solidDisabled,
        ],

        destructive: [
          "text-white [text-shadow:0_1px_0_color-mix(in_oklch,var(--destructive),black_24%)]",
          "border-[color-mix(in_oklch,var(--destructive),black_18%)]",
          "bg-[linear-gradient(180deg,color-mix(in_oklch,var(--destructive),white_5%)_0%,color-mix(in_oklch,var(--destructive),black_5%)_100%)]",
          "shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--destructive),white_20%),inset_0_-1px_0_0_color-mix(in_oklch,var(--destructive),black_16%),0_1px_0_0_color-mix(in_oklch,var(--destructive),black_24%)]",
          "hover:bg-[linear-gradient(180deg,color-mix(in_oklch,var(--destructive),white_10%)_0%,var(--destructive)_100%)]",
          "hover:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--destructive),white_26%),inset_0_-1px_0_0_color-mix(in_oklch,var(--destructive),black_14%),0_1px_0_0_color-mix(in_oklch,var(--destructive),black_26%)]",
          "active:not-aria-[haspopup]:bg-[color-mix(in_oklch,var(--destructive),black_7%)] active:not-aria-[haspopup]:bg-none",
          "active:not-aria-[haspopup]:shadow-[inset_0_1.5px_0_0_color-mix(in_oklch,var(--destructive),black_24%)]",
          "focus-visible:outline-destructive",
          ...solidDisabled,
        ],

        ghost: [
          "text-foreground",
          "hover:border-[color-mix(in_oklch,var(--border),var(--foreground)_8%)] hover:bg-muted",
          "hover:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--muted),white_45%),inset_0_-1px_0_0_color-mix(in_oklch,var(--muted),black_7%)]",
          "dark:hover:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--muted),white_10%),inset_0_-1px_0_0_black]",
          "active:not-aria-[haspopup]:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_5%)]",
          "active:not-aria-[haspopup]:shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--muted),black_12%)]",
          "aria-expanded:border-border aria-expanded:bg-muted",
          "disabled:text-[color-mix(in_oklch,var(--foreground)_38%,var(--background))]",
        ],

        link: [
          "text-primary underline-offset-4 hover:underline",
          "active:not-aria-[haspopup]:translate-y-0",
          "disabled:text-[color-mix(in_oklch,var(--foreground)_38%,var(--background))]",
        ],
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : ButtonPrimitive

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...(props as any)}
    />
  )
}

export { Button, buttonVariants }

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
      <Button variant="destructive" size="sm">
        Delete
      </Button>
    </div>
  )
}
```

---

## API Reference

### Button

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"default" \| "outline" \| "secondary" \| "ghost" \| "destructive" \| "link"` | `"default"` | Visual style variant. |
| `size` | `"default" \| "xs" \| "sm" \| "lg" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"default"` | Button height, padding, and icon sizing. |
| `asChild` | `boolean` | `false` | Renders the child element via `Slot` instead of `<button>`. |
| `className` | `string` | `undefined` | Additional CSS classes for styling. |
