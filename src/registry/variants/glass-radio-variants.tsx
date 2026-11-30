import { useState } from "react"

import type { ComponentVariant } from "@/features/component-ui/types"
import {
  GlassRadioGroup,
  GlassRadioItem,
} from "@/registry/animated/glass-radio"

export function GlassRadioVertical() {
  const [value, setValue] = useState("pro")

  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <GlassRadioGroup
        value={value}
        onValueChange={(next) => setValue(String(next))}
      >
        <GlassRadioItem
          value="starter"
          label="Starter"
          description="Up to 3 projects."
        />
        <GlassRadioItem
          value="pro"
          label="Pro Studio"
          description="Unlimited registries."
        />
        <GlassRadioItem
          value="enterprise"
          label="Enterprise"
          description="Dedicated SLA."
        />
      </GlassRadioGroup>
    </div>
  )
}

export function GlassRadioHorizontal() {
  const [value, setValue] = useState("daily")

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassRadioGroup
        orientation="horizontal"
        value={value}
        onValueChange={(next) => setValue(String(next))}
      >
        <GlassRadioItem value="daily" label="Daily" />
        <GlassRadioItem value="weekly" label="Weekly" />
        <GlassRadioItem value="monthly" label="Monthly" />
      </GlassRadioGroup>
    </div>
  )
}

export function GlassRadioSizesColors() {
  const [value, setValue] = useState("emerald")

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassRadioGroup
        size="lg"
        color="#10b981"
        value={value}
        onValueChange={(next) => setValue(String(next))}
      >
        <GlassRadioItem value="emerald" label="Emerald (Large)" />
        <GlassRadioItem value="amber" color="#f59e0b" label="Amber Accent" />
        <GlassRadioItem value="rose" color="#f43f5e" label="Rose Accent" />
      </GlassRadioGroup>
    </div>
  )
}

export const GLASS_RADIO_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-radio-vertical",
    title: "Vertical Group",
    description:
      "Refracting glass radio caps with spring-animated inner dot and descriptions.",
    component: GlassRadioVertical,
  },
  {
    id: "glass-radio-horizontal",
    title: "Horizontal Group",
    description: "Inline horizontal radio group for compact option rows.",
    component: GlassRadioHorizontal,
  },
  {
    id: "glass-radio-sizes-colors",
    title: "Sizes & Accent Colors",
    description: "Large 28px glass radio caps with per-item accent colors.",
    component: GlassRadioSizesColors,
  },
]
