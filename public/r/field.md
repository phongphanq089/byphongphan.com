# Field

> Composable layout primitives for building accessible form fields with labels, descriptions, errors, and fieldsets.

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/field.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install class-variance-authority
```

      - Copy and paste the component into your project:
      ```tsx
// ui/field.tsx
import { cva, type VariantProps } from "class-variance-authority"
import { useMemo } from "react"
import type * as React from "react"

import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

import { Label } from "./label"

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-4 border-0 p-0",
        "has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-2 font-medium text-foreground",
        "data-[variant=legend]:text-base data-[variant=legend]:leading-6 data-[variant=legend]:font-semibold",
        "data-[variant=label]:text-sm data-[variant=label]:leading-5",
        className
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5",
        "data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        className
      )}
      {...props}
    />
  )
}

const fieldVariants = cva("group/field flex w-full", {
  variants: {
    orientation: {
      vertical: "flex-col gap-1.5 *:w-full [&>.sr-only]:w-auto",
      horizontal: [
        "flex-row items-center gap-3",
        "has-[>[data-slot=field-content]]:items-start",
        "*:[[data-slot=field-label],[data-slot=field-title]]:flex-auto",
        "has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio],[data-slot=checkbox],[data-slot=radio-group-item]]:mt-0.5",
      ],
      responsive: [
        "flex-col gap-1.5 *:w-full [&>.sr-only]:w-auto",
        "@md/field-group:flex-row @md/field-group:items-center @md/field-group:gap-3 @md/field-group:*:w-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:items-start",
        "@md/field-group:*:[[data-slot=field-label],[data-slot=field-title]]:flex-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio],[data-slot=checkbox],[data-slot=radio-group-item]]:mt-0.5",
      ],
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-1 leading-snug",
        className
      )}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        // Base label (Solid)
        "group/field-label peer/field-label flex w-fit items-center gap-2 text-sm leading-5 font-medium text-foreground select-none",
        "group-data-[invalid=true]/field:text-destructive",
        "group-data-[disabled=true]/field:cursor-not-allowed group-data-[disabled=true]/field:text-muted-foreground",

        // Card-style label (khi bọc một <Field> bên trong, VD: Radio/Checkbox Card)
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:cursor-pointer has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:items-stretch",
        "has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-input has-[>[data-slot=field]]:bg-background",
        "has-[>[data-slot=field]]:transition-[border-color,box-shadow,background-color] has-[>[data-slot=field]]:duration-150 has-[>[data-slot=field]]:ease-out",
        "*:data-[slot=field]:p-3",

        // Card Hover (Solid)
        "has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:not-has-[:focus-visible]:hover:border-input-hover",

        // Card Checked (Solid - tương thích cả Base UI data-checked và native :checked)
        "has-[>[data-slot=field]]:has-[[data-checked],:checked]:border-ring has-[>[data-slot=field]]:has-[[data-checked],:checked]:bg-accent",

        // Card Focus (Solid crisp 2px border - đồng bộ Input & InputGroup)
        "has-[>[data-slot=field]]:has-[:focus-visible]:border-ring has-[>[data-slot=field]]:has-[:focus-visible]:ring-1 has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring",

        // Card Invalid (Solid)
        "has-[>[data-slot=field]]:has-[[aria-invalid='true']]:border-destructive",
        "has-[>[data-slot=field]]:has-[:focus-visible]:has-[[aria-invalid='true']]:border-destructive has-[>[data-slot=field]]:has-[:focus-visible]:has-[[aria-invalid='true']]:ring-destructive",

        // Card Disabled (Solid)
        "has-[>[data-slot=field]]:has-[:disabled,[data-disabled]]:cursor-not-allowed has-[>[data-slot=field]]:has-[:disabled,[data-disabled]]:border-input has-[>[data-slot=field]]:has-[:disabled,[data-disabled]]:bg-muted has-[>[data-slot=field]]:has-[:disabled,[data-disabled]]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-title"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-5 font-medium text-foreground",
        "group-data-[invalid=true]/field:text-destructive",
        "group-data-[disabled=true]/field:cursor-not-allowed group-data-[disabled=true]/field:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-left text-[13px] leading-5 font-normal text-muted-foreground",
        "group-data-[orientation=horizontal]/field:text-balance",
        "[[data-slot=field-legend]+&]:-mt-2",
        "[&>a]:font-medium [&>a]:text-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={Boolean(children)}
      className={cn("flex w-full items-center gap-3", className)}
      {...props}
    >
      <Separator className="flex-1" />
      {children && (
        <>
          <span
            className="shrink-0 text-xs font-medium text-muted-foreground"
            data-slot="field-separator-content"
          >
            {children}
          </span>
          <Separator className="flex-1" />
        </>
      )}
    </div>
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueMessages = Array.from(
      new Set(
        errors
          .map((error) => error?.message?.trim())
          .filter((message): message is string => Boolean(message))
      )
    )

    if (uniqueMessages.length === 0) {
      return null
    }

    if (uniqueMessages.length === 1) {
      return uniqueMessages[0]
    }

    return (
      <ul className="ms-4 flex list-disc flex-col gap-1">
        {uniqueMessages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn(
        "text-[13px] leading-5 font-normal text-destructive",
        className
      )}
      {...props}
    >
      {content}
    </div>
  )
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
}

```

      - Update the import paths to match your project directory structure.
    
  

---

## Anatomy

```text
FieldSet (<fieldset>)
├── FieldLegend
├── FieldDescription
└── FieldGroup
    ├── Field (orientation: "vertical" | "horizontal" | "responsive")
    │   ├── FieldLabel
    │   ├── {control} (Input, Select, Switch, Checkbox...)
    │   ├── FieldDescription
    │   └── FieldError
    ├── FieldSeparator
    └── Field
        ├── FieldContent (FieldLabel + FieldDescription)
        └── {control}
```

---

## Usage

```tsx
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
```

```tsx
export function FieldExample() {
  return (
    <Field data-invalid="true">
      <FieldLabel htmlFor="handle">Handle</FieldLabel>
      <Input id="handle" aria-invalid />
      <FieldDescription>Lowercase letters and dashes only.</FieldDescription>
      <FieldError>Handle cannot contain spaces.</FieldError>
    </Field>
  )
}
```

---

## API Reference

### Field

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `orientation` | `"vertical" \| "horizontal" \| "responsive"` | `"vertical"` | Layout direction of label, control, and helper text. |
| `data-invalid` | `boolean` | `undefined` | Applies destructive color to the field group. |

### FieldLegend

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"legend" \| "label"` | `"legend"` | Typography scale of the fieldset legend. |

### FieldError

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `errors` | `Array<{ message?: string } \| undefined>` | `undefined` | List of validation errors; deduplicated and rendered as a list when multiple. |
