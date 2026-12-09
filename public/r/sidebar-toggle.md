# Sidebar Toggle

> Animated sidebar toggle button with five spring-physics concepts: skeleton menu lines, floating island detach, content area reflow, elastic resizable sash, and directional arrow.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/sidebar-toggle.json
```

  
    
      - Install dependencies:
      ```bash
npm install motion clsx tailwind-merge
```
      - Copy and paste the component into your project:
      ```tsx
// animated/sidebar-toggle.tsx
import { motion, useReducedMotion } from "motion/react"
import * as React from "react"

import { cn } from "@/lib/utils"

export type SidebarToggleVariant =
  | "skeleton-lines"
  | "floating-island"
  | "content-reflow"
  | "elastic-sash"
  | "directional-arrow"

export type SidebarToggleSize = "sm" | "md" | "lg" | "xl"

export interface SidebarToggleProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> {
  /** Visual animation style of the sidebar toggle. @default "skeleton-lines" */
  variant?: SidebarToggleVariant
  /** Controlled open state of the sidebar. */
  open?: boolean
  /** Initial open state when uncontrolled. @default true */
  defaultOpen?: boolean
  /** Callback fired when the toggle state changes. */
  onOpenChange?: (open: boolean) => void
  /** Button size preset. @default "md" */
  size?: SidebarToggleSize
}

const SPRING_BOUNCE = {
  type: "spring",
  stiffness: 450,
  damping: 26,
  mass: 0.8,
} as const

const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 520,
  damping: 32,
  mass: 0.7,
} as const

const SIZE_CLASSES: Record<SidebarToggleSize, string> = {
  sm: "size-9 rounded-lg [&_svg]:size-5.5",
  md: "size-10 rounded-xl [&_svg]:size-6",
  lg: "size-11 rounded-xl [&_svg]:size-7",
  xl: "size-20 rounded-2xl [&_svg]:size-12",
}

function SkeletonLinesIcon({
  isOpen,
  hovered,
  reducedMotion,
}: {
  isOpen: boolean
  hovered: boolean
  reducedMotion: boolean
}) {
  const transition = reducedMotion ? { duration: 0 } : SPRING_BOUNCE
  const lineTransition = reducedMotion ? { duration: 0 } : SPRING_SNAPPY

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <motion.rect
        x="5"
        y="6"
        height="12"
        rx="2"
        fill="currentColor"
        initial={false}
        animate={{
          width: isOpen ? (hovered ? 6.5 : 7.5) : hovered ? 3.5 : 2,
          opacity: isOpen ? 0.25 : 0.45,
        }}
        transition={transition}
      />
      {[8.5, 12, 15.5].map((yPos, i) => (
        <motion.line
          key={yPos}
          x1="6.8"
          y1={yPos}
          y2={yPos}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={false}
          animate={{
            x2: isOpen ? (i === 1 ? 9.5 : 10.5) : 6.8,
            opacity: isOpen ? 1 : 0,
          }}
          transition={{
            ...lineTransition,
            delay: reducedMotion ? 0 : isOpen ? i * 0.035 : 0,
          }}
        />
      ))}
    </svg>
  )
}

function FloatingIslandIcon({
  isOpen,
  hovered,
  reducedMotion,
}: {
  isOpen: boolean
  hovered: boolean
  reducedMotion: boolean
}) {
  const transition = reducedMotion ? { duration: 0 } : SPRING_BOUNCE

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <motion.rect
        fill="currentColor"
        initial={false}
        animate={{
          x: isOpen ? (hovered ? 5.2 : 5.8) : hovered ? 4.2 : 3.2,
          y: isOpen ? 6.5 : 4.2,
          width: isOpen ? 6 : hovered ? 3.2 : 2.2,
          height: isOpen ? 11 : 15.6,
          rx: isOpen ? 2 : 1,
          opacity: isOpen ? 1 : 0.5,
        }}
        transition={transition}
      />
    </svg>
  )
}

function ContentReflowIcon({
  isOpen,
  hovered,
  reducedMotion,
}: {
  isOpen: boolean
  hovered: boolean
  reducedMotion: boolean
}) {
  const transition = reducedMotion ? { duration: 0 } : SPRING_BOUNCE
  const contentStartX = isOpen ? (hovered ? 13 : 14) : hovered ? 10.5 : 9

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <motion.rect
        x="5.5"
        y="6.5"
        height="11"
        rx="1.75"
        fill="currentColor"
        initial={false}
        animate={{
          width: isOpen ? (hovered ? 5.2 : 6.2) : hovered ? 3.2 : 1.8,
          opacity: isOpen ? 1 : 0.4,
        }}
        transition={transition}
      />
      <motion.line
        y1="9"
        y2="9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        initial={false}
        animate={{
          x1: contentStartX,
          x2: 18.2,
          opacity: isOpen ? 0.45 : 0.9,
        }}
        transition={transition}
      />
      <motion.line
        y1="12.5"
        y2="12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        initial={false}
        animate={{
          x1: contentStartX,
          x2: 16.5,
          opacity: isOpen ? 0.3 : 0.65,
        }}
        transition={{
          ...transition,
          delay: reducedMotion ? 0 : 0.02,
        }}
      />
    </svg>
  )
}

function ElasticSashIcon({
  isOpen,
  hovered,
  reducedMotion,
}: {
  isOpen: boolean
  hovered: boolean
  reducedMotion: boolean
}) {
  const transition = reducedMotion ? { duration: 0 } : SPRING_BOUNCE
  const grabberTransition = reducedMotion ? { duration: 0 } : SPRING_SNAPPY
  const dividerX = isOpen ? (hovered ? 10.5 : 11.5) : hovered ? 8.5 : 7

  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      animate={
        reducedMotion
          ? undefined
          : {
              scaleX: hovered ? 1.05 : 1,
              scaleY: hovered ? 0.97 : 1,
            }
      }
      transition={transition}
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <motion.rect
        x="4"
        y="5"
        height="14"
        rx="2.5"
        fill="currentColor"
        initial={false}
        animate={{
          width: Math.max(0, dividerX - 4),
          opacity: isOpen ? 0.85 : 0.2,
        }}
        transition={transition}
      />
      <motion.line
        y1="4.5"
        y2="19.5"
        stroke="currentColor"
        strokeWidth="1.75"
        initial={false}
        animate={{
          x1: dividerX,
          x2: dividerX,
        }}
        transition={transition}
      />
      <motion.rect
        y="9.5"
        width="2.4"
        height="5"
        rx="1.2"
        className="fill-background"
        stroke="currentColor"
        strokeWidth="1.4"
        initial={false}
        animate={{
          x: dividerX - 1.2,
          scaleY: hovered ? 1.15 : 0.6,
          opacity: hovered ? 1 : 0,
        }}
        transition={grabberTransition}
      />
    </motion.svg>
  )
}

function DirectionalArrowIcon({
  isOpen,
  hovered,
  reducedMotion,
}: {
  isOpen: boolean
  hovered: boolean
  reducedMotion: boolean
}) {
  const transition = reducedMotion ? { duration: 0 } : SPRING_BOUNCE

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <motion.rect
        x="5.5"
        y="6.5"
        height="11"
        rx="1.75"
        fill="currentColor"
        initial={false}
        animate={{
          width: isOpen ? (hovered ? 5.2 : 6) : hovered ? 3 : 2,
          opacity: isOpen ? 0.85 : 0.35,
        }}
        transition={transition}
      />
      <motion.g
        style={{ transformOrigin: "14.6px 12px" }}
        initial={false}
        animate={{
          rotate: isOpen ? 0 : 180,
          x: hovered ? (isOpen ? -0.9 : 0.9) : 0,
        }}
        transition={transition}
      >
        <path
          d="M16 9.2L13.2 12L16 14.8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>
    </svg>
  )
}

export function SidebarToggle({
  variant = "skeleton-lines",
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  size = "md",
  className,
  onClick,
  type = "button",
  "aria-label": ariaLabel,
  ...props
}: SidebarToggleProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [hovered, setHovered] = React.useState(false)
  const shouldReduceMotion = useReducedMotion() ?? false

  const isControlled = controlledOpen !== undefined
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const nextOpen = !isOpen
    if (!isControlled) {
      setUncontrolledOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
    onClick?.(event)
  }

  const tapAnimation = shouldReduceMotion
    ? undefined
    : variant === "elastic-sash"
      ? { scaleX: 0.9, scaleY: 1.06 }
      : { scale: 0.92 }

  return (
    <motion.button
      type={type}
      aria-expanded={isOpen}
      aria-label={ariaLabel ?? (isOpen ? "Collapse sidebar" : "Expand sidebar")}
      onClick={handleClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileTap={tapAnimation}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center border border-border/60 bg-muted/70 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
        SIZE_CLASSES[size],
        className
      )}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {variant === "skeleton-lines" && (
        <SkeletonLinesIcon
          isOpen={isOpen}
          hovered={hovered}
          reducedMotion={shouldReduceMotion}
        />
      )}
      {variant === "floating-island" && (
        <FloatingIslandIcon
          isOpen={isOpen}
          hovered={hovered}
          reducedMotion={shouldReduceMotion}
        />
      )}
      {variant === "content-reflow" && (
        <ContentReflowIcon
          isOpen={isOpen}
          hovered={hovered}
          reducedMotion={shouldReduceMotion}
        />
      )}
      {variant === "elastic-sash" && (
        <ElasticSashIcon
          isOpen={isOpen}
          hovered={hovered}
          reducedMotion={shouldReduceMotion}
        />
      )}
      {variant === "directional-arrow" && (
        <DirectionalArrowIcon
          isOpen={isOpen}
          hovered={hovered}
          reducedMotion={shouldReduceMotion}
        />
      )}
    </motion.button>
  )
}

```
      - Update the import paths to match your project directory structure.
    
  

---

## Variants

- **`skeleton-lines`** — Staggered menu lines inside the sidebar slide out when open and collapse smoothly on close.
- **`floating-island`** — Bento/Arc-inspired floating panel that detaches inward when open and snaps flush to the left frame edge when closed.
- **`content-reflow`** — Animates both the sidebar and adjacent content lines expanding to fill the reclaimed space when collapsed.
- **`elastic-sash`** — IDE splitter aesthetic with a hover-revealed grabber pill and squash-and-stretch spring tap physics.
- **`directional-arrow`** — Clean directional arrow that rotates 180° and nudges toward the collapse/expand direction on hover.

---

## Usage

### Uncontrolled

```tsx
import { SidebarToggle } from "@/components/sidebar-toggle"

export function Example() {
  return <SidebarToggle variant="skeleton-lines" defaultOpen />
}
```

### Controlled

```tsx
import { useState } from "react"

import { SidebarToggle } from "@/components/sidebar-toggle"

export function ControlledExample() {
  const [open, setOpen] = useState(true)

  return (
    <SidebarToggle
      variant="directional-arrow"
      size="md"
      open={open}
      onOpenChange={setOpen}
    />
  )
}
```

---

## Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `variant` | `"skeleton-lines" \| "floating-island" \| "content-reflow" \| "elastic-sash" \| "directional-arrow"` | `"skeleton-lines"` | Visual animation style of the sidebar toggle icon. |
| `open` | `boolean` | `undefined` | Controlled open state of the sidebar. |
| `defaultOpen` | `boolean` | `true` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | `undefined` | Callback fired when the toggle state changes. |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | Button size preset (`size-9`, `size-10`, `size-11`, `size-20`). |
| `className` | `string` | `undefined` | Additional CSS classes applied to the button element. |
