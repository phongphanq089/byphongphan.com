import { useState } from "react"

import type { ComponentVariant } from "@/features/component-ui/types"
import { GlassSwitch } from "@/registry/animated/glass-switch"

export function GlassSwitchDefault() {
  const [checked, setChecked] = useState(true)

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassSwitch
        checked={checked}
        onCheckedChange={setChecked}
        label="Liquid refraction"
        description="Drag or tap to slide the glass knob."
      />
    </div>
  )
}

export function GlassSwitchSizesColors() {
  return (
    <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 p-6">
      <GlassSwitch defaultChecked size="sm" label="Small (22px)" />
      <GlassSwitch
        defaultChecked
        size="md"
        color="#10b981"
        label="Medium Emerald"
      />
      <GlassSwitch
        defaultChecked
        size="lg"
        color="#8b5cf6"
        label="Large Violet"
      />
    </div>
  )
}

export function GlassSwitchLeftLabel() {
  const [airplane, setAirplane] = useState(false)

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassSwitch
        checked={airplane}
        onCheckedChange={setAirplane}
        labelSide="left"
        label="Airplane Mode"
        description="Disable all wireless radios."
      />
    </div>
  )
}

export const GLASS_SWITCH_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-switch-default",
    title: "Default",
    description:
      "iOS-proportioned liquid glass switch with drag-to-toggle and lens swell.",
    component: GlassSwitchDefault,
  },
  {
    id: "glass-switch-sizes-colors",
    title: "Sizes & Accent Colors",
    description:
      "Scaled 22px, 28px, and 36px tracks with custom accent fill colors.",
    component: GlassSwitchSizesColors,
  },
  {
    id: "glass-switch-left-label",
    title: "Left Label",
    description: "Settings-row layout with label aligned to the left.",
    component: GlassSwitchLeftLabel,
  },
]
