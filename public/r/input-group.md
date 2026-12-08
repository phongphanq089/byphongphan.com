# Input Group

> Composes inputs and textareas with inline or block addons such as icons, prefixes, badges, keyboard shortcuts, and action buttons.

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/input-group.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install @base-ui/react class-variance-authority
```

      - Copy and paste the component into your project:
      ```tsx
// ui/input-group.tsx
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "cn"
import { Input, type InputProps } from "./input"
import { Textarea, type TextareaProps } from "./textarea"

const inputGroupVariants = cva(
  [
    // Layout & Surface (Solid)
    "relative inline-flex w-full min-w-0 items-center overflow-hidden border border-input bg-background text-foreground",
    ,
    "transition-[border-color,box-shadow,background-color] duration-150 ease-out",

    // Hover (Solid - chỉ kích hoạt khi bình thường)
    "not-has-[input:disabled,textarea:disabled]:not-has-[input:focus-visible,textarea:focus-visible]:not-has-[input[aria-invalid='true'],textarea[aria-invalid='true']]:hover:border-input-hover",

    // Focus (Solid crisp 2px border - chỉ sáng khi focus vào input/textarea)
    "has-[input:focus-visible,textarea:focus-visible]:border-ring has-[input:focus-visible,textarea:focus-visible]:ring-1 has-[input:focus-visible,textarea:focus-visible]:ring-ring",

    // Invalid (Solid - chỉ bắt đúng aria-invalid="true")
    "has-[input[aria-invalid='true'],textarea[aria-invalid='true']]:border-destructive",
    "has-[input:focus-visible,textarea:focus-visible]:has-[input[aria-invalid='true'],textarea[aria-invalid='true']]:border-destructive",
    "has-[input:focus-visible,textarea:focus-visible]:has-[input[aria-invalid='true'],textarea[aria-invalid='true']]:ring-destructive",

    // Disabled (Solid)
    "has-[input:disabled,textarea:disabled]:cursor-not-allowed has-[input:disabled,textarea:disabled]:border-input has-[input:disabled,textarea:disabled]:bg-muted",

    // Tự động co giãn chiều cao theo data-size của InputGroupInput bên trong
    "has-[[data-slot=input-control][data-size=sm]]:h-8 has-[[data-slot=input-control][data-size=sm]]:rounded-md has-[[data-slot=input-control][data-size=sm]]:text-sm",
    "has-[[data-slot=input-control][data-size=lg]]:h-11 has-[[data-slot=input-control][data-size=lg]]:rounded-lg has-[[data-slot=input-control][data-size=lg]]:text-base",

    // Bỏ wrapper trung gian để input/textarea ăn trực tiếp layout của InputGroup
    "*:[[data-slot=input-control],[data-slot=textarea-control]]:contents",

    // Khoảng cách giữa addon inline và thẻ input
    "has-data-[align=inline-start]:[&_input]:ps-2",
    "has-data-[align=inline-end]:[&_input]:pe-2",
    "has-data-[align=inline-start]:[[data-size=sm]_input]:ps-1.5",
    "has-data-[align=inline-end]:[[data-size=sm]_input]:pe-1.5",

    // Chế độ nhiều dòng (Textarea hoặc có addon block-start / block-end)
    "has-[textarea]:h-auto has-[textarea]:flex-col has-[textarea]:items-stretch",
    "has-data-[align=block-start]:h-auto has-data-[align=block-start]:flex-col has-data-[align=block-start]:items-stretch",
    "has-data-[align=block-end]:h-auto has-data-[align=block-end]:flex-col has-data-[align=block-end]:items-stretch",

    // Giữ chiều cao tối thiểu cho <input> khi dùng chung với block-start / block-end
    "has-data-[align=block-end]:[&_input]:h-9 has-data-[align=block-start]:[&_input]:h-9",
    "has-data-[align=block-end]:[[data-size=sm]_input]:h-8 has-data-[align=block-start]:[[data-size=sm]_input]:h-8",
    "has-data-[align=block-end]:[[data-size=lg]_input]:h-11 has-data-[align=block-start]:[[data-size=lg]_input]:h-11",

    // Chuẩn hóa Textarea bên trong group
    "[&_textarea]:min-h-24 [&_textarea]:w-full [&_textarea]:resize-none [&_textarea]:bg-transparent [&_textarea]:px-3 [&_textarea]:py-2.5 [&_textarea]:outline-none",
  ],
  {
    variants: {
      size: {
        sm: "h-8 rounded-md text-sm",
        default: "h-9 rounded-lg text-base sm:text-sm",
        lg: "h-11 rounded-lg text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

const inputGroupAddonVariants = cva(
  [
    "flex shrink-0 cursor-text items-center justify-center gap-2 text-muted-foreground select-none",
    "[&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      align: {
        "inline-start":
          "order-first ps-3 has-[>[data-slot=badge]]:ps-2 has-[>button]:ps-1.5 has-[>kbd]:ps-2",
        "inline-end":
          "order-last pe-3 has-[>[data-slot=badge]]:pe-2 has-[>button]:pe-1.5 has-[>kbd]:pe-2",
        "block-start":
          "order-first w-full justify-start px-3 pt-2.5 [.border-b]:border-input [.border-b]:pb-2.5",
        "block-end":
          "order-last w-full justify-start px-3 pb-2.5 [.border-t]:border-input [.border-t]:pt-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

export type InputGroupProps = React.ComponentProps<"div"> &
  VariantProps<typeof inputGroupVariants>

export function InputGroup({
  className,
  size = "default",
  ...props
}: InputGroupProps): React.ReactElement {
  return (
    <div
      className={cn(inputGroupVariants({ size }), className)}
      data-size={size}
      data-slot="input-group"
      role="group"
      {...props}
    />
  )
}

export function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof inputGroupAddonVariants>): React.ReactElement {
  return (
    <div
      className={cn(inputGroupAddonVariants({ align }), className)}
      data-align={align}
      data-slot="input-group-addon"
      onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => {
        const target = e.target as Element
        if (!e.currentTarget.contains(target)) return

        const isInteractive = target.closest(
          "button, a, input, select, textarea, [role='button'], [role='combobox'], [role='listbox'], [data-slot='select-trigger']"
        )
        if (isInteractive) return

        e.preventDefault()
        const parent = e.currentTarget.parentElement
        const field = parent?.querySelector<
          HTMLInputElement | HTMLTextAreaElement
        >("input:not(:disabled), textarea:not(:disabled)")

        if (field && document.activeElement !== field) {
          field.focus()
        }
      }}
      {...props}
    />
  )
}

export function InputGroupText({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 truncate text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      data-slot="input-group-text"
      {...props}
    />
  )
}

export function InputGroupInput({
  className,
  ...props
}: InputProps): React.ReactElement {
  return <Input className={className} unstyled {...props} />
}

export function InputGroupTextarea({
  className,
  ...props
}: TextareaProps): React.ReactElement {
  return <Textarea className={className} unstyled {...props} />
}

```

      - Update the import paths to match your project directory structure.
    
  

---

## Anatomy

```text
InputGroup (role="group")
├── InputGroupAddon (align: "inline-start" | "block-start")
│   └── InputGroupText / Button / Kbd / Badge
├── InputGroupInput | InputGroupTextarea
└── InputGroupAddon (align: "inline-end" | "block-end")
```

---

## Usage

```tsx
import { Search } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
```

```tsx
export function InputGroupExample() {
  return (
    <InputGroup>
      <InputGroupAddon align="inline-start">
        <InputGroupText>
          <Search />
        </InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder="Search..." />
      <InputGroupAddon align="inline-end">
        <Kbd>⌘K</Kbd>
      </InputGroupAddon>
    </InputGroup>
  )
}
```

---

## API Reference

### InputGroupAddon

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `align` | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` | Placement of the addon relative to the input or textarea. |
| `className` | `string` | `undefined` | Additional CSS classes for styling. |
