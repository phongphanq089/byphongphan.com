# Input

> Displays a form input field powered by Base UI with calibrated sizes, focus rings, and validation states.

## Installation

  

  
    ```bash
npx shadcn@latest add https://byphongphan.com/r/input.json
```
  

  
    
      - Install the following dependencies:
      ```bash
npm install @base-ui/react
```

      - Copy and paste the component into your project:
      ```tsx
// ui/input.tsx
import { Input as InputPrimitive } from "@base-ui/react/input"
import type * as React from "react"
import { cn } from "cn"

type InputSize = "sm" | "default" | "lg"

export type InputProps = Omit<
  InputPrimitive.Props & React.RefAttributes<HTMLInputElement>,
  "size"
> & {
  size?: InputSize | number
  unstyled?: boolean
  nativeInput?: boolean
  startContent?: React.ReactNode
  endContent?: React.ReactNode
}

const SIZE_STYLES: Record<InputSize, { wrapper: string; input: string }> = {
  sm: {
    wrapper: "h-8 rounded-md text-sm",
    input: "px-2.5",
  },
  default: {
    wrapper: "h-9 rounded-lg text-base sm:text-sm",
    input: "px-3",
  },
  lg: {
    wrapper: "h-11 rounded-lg text-base",
    input: "px-3.5",
  },
}

const BASE_WRAPPER_STYLES = [
  // Surface & Border (Solid) — overflow-hidden chặn lớp autofill đè lên góc bo tròn
  "relative inline-flex w-full items-center overflow-hidden border border-input bg-background text-foreground",
  "transition-[border-color,box-shadow,background-color] duration-150 ease-out",

  // Hover (Solid)
  "not-has-disabled:not-has-focus-visible:not-has-aria-invalid:hover:border-input-hover",

  // Focus (Solid crisp 2px border: 1px border + 1px ring)
  "has-focus-visible:border-ring has-focus-visible:ring-1 has-focus-visible:ring-ring",

  // Invalid (Solid)
  "has-aria-invalid:border-destructive",
  "has-focus-visible:has-aria-invalid:border-destructive has-focus-visible:has-aria-invalid:ring-destructive",

  // Disabled (Solid)
  "has-disabled:cursor-not-allowed has-disabled:border-input has-disabled:bg-muted",
]

const BASE_INPUT_STYLES = [
  "h-full w-full min-w-0 flex-1 rounded-[inherit] bg-transparent leading-normal text-foreground caret-foreground outline-none",
  "placeholder:text-placeholder",
  "disabled:cursor-not-allowed disabled:text-muted-foreground disabled:placeholder:text-placeholder",
  "autofill:[-webkit-text-fill-color:var(--foreground)] autofill:shadow-[inset_0_0_0_1000px_var(--background)]",
  "disabled:autofill:[-webkit-text-fill-color:var(--muted-foreground)] disabled:autofill:shadow-[inset_0_0_0_1000px_var(--muted)]",
]

export function Input({
  className,
  size = "default",
  unstyled = false,
  nativeInput = false,
  startContent,
  endContent,
  style,
  type,
  ...props
}: InputProps): React.ReactElement {
  const visualSize: InputSize = typeof size === "number" ? "default" : size
  const htmlSize = typeof size === "number" ? size : undefined
  const sizeConfig = SIZE_STYLES[visualSize]

  const inputClassName = cn(
    BASE_INPUT_STYLES,
    sizeConfig.input,
    startContent && "ps-2",
    endContent && "pe-2",
    type === "search" &&
      "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
    type === "file" &&
      "py-1.5 text-muted-foreground file:me-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground"
  )

  const renderInput = () => {
    if (nativeInput) {
      const {
        onValueChange: _onValueChange,
        render: _render,
        ...nativeProps
      } = props as InputPrimitive.Props

      return (
        <input
          className={inputClassName}
          data-slot="input"
          size={htmlSize}
          style={typeof style === "function" ? undefined : style}
          type={type}
          {...(nativeProps as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      )
    }

    return (
      <InputPrimitive
        className={inputClassName}
        data-slot="input"
        size={htmlSize}
        style={style}
        type={type}
        {...props}
      />
    )
  }

  return (
    <span
      className={
        cn(!unstyled && [BASE_WRAPPER_STYLES, sizeConfig.wrapper], className) ||
        undefined
      }
      data-size={visualSize}
      data-slot="input-control"
    >
      {startContent && (
        <span
          className="inline-flex shrink-0 items-center ps-3 text-muted-foreground [&_svg]:size-4"
          data-slot="input-start"
        >
          {startContent}
        </span>
      )}

      {renderInput()}

      {endContent && (
        <span
          className="inline-flex shrink-0 items-center pe-3 text-muted-foreground [&_svg]:size-4"
          data-slot="input-end"
        >
          {endContent}
        </span>
      )}
    </span>
  )
}

export { InputPrimitive }

```

      - Update the import paths to match your project directory structure.
    
  

---

## Anatomy

```text
Input ([data-slot="input-control"])
└── InputPrimitive | <input /> ([data-slot="input"])
```

---

## Usage

```tsx
import { Input } from "@/components/ui/input"
```

```tsx
export function InputExample() {
  return <Input type="email" placeholder="Email" />
}
```

---

## API Reference

### Input

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `size` | `"sm" \| "default" \| "lg" \| number` | `"default"` | Visual height preset or native HTML `size` attribute. |
| `unstyled` | `boolean` | `false` | Removes the outer border/ring container (used inside `InputGroup`). |
| `nativeInput` | `boolean` | `false` | Renders a plain `<input />` instead of Base UI `InputPrimitive`. |
| `className` | `string` | `undefined` | Additional CSS classes for the outer control wrapper. |
