import { SunIcon, Volume2Icon, VolumeXIcon } from "lucide-react"
import { useState } from "react"

import type { ComponentVariant } from "@/features/component-ui/types"
import { GlassSlider } from "@/registry/animated/glass-slider"

export function GlassSliderDefault() {
  const [value, setValue] = useState(64)

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassSlider
        label="Volume"
        value={value}
        onValueChange={setValue}
        startIcon={<VolumeXIcon />}
        endIcon={<Volume2Icon />}
        formatValue={(v) => `${Math.round(v)}%`}
      />
    </div>
  )
}

export function GlassSliderClearRest() {
  const [value, setValue] = useState(72)

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassSlider
        label="Display Brightness"
        value={value}
        onValueChange={setValue}
        restFrost={0}
        color="#f59e0b"
        endIcon={<SunIcon />}
        formatValue={(v) => `${Math.round(v)}%`}
      />
    </div>
  )
}

export function GlassSliderSizes() {
  return (
    <div className="flex min-h-[280px] w-full flex-col items-center justify-center gap-6 p-6">
      <GlassSlider label="Small" size="sm" defaultValue={35} />
      <GlassSlider label="Medium" size="md" defaultValue={55} />
      <GlassSlider label="Large" size="lg" defaultValue={75} />
    </div>
  )
}

export const GLASS_SLIDER_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-slider-default",
    title: "Default (Volume)",
    description:
      "Resting frosted pill that morphs into a clear refracting glass lens while dragged.",
    component: GlassSliderDefault,
  },
  {
    id: "glass-slider-clear-rest",
    title: "Clear Glass at Rest",
    description:
      "Always-clear liquid glass lens (restFrost=0) with custom amber accent fill.",
    component: GlassSliderClearRest,
  },
  {
    id: "glass-slider-sizes",
    title: "Sizes",
    description:
      "Scaled track and glass lens proportions across sm, md, and lg.",
    component: GlassSliderSizes,
  },
]
