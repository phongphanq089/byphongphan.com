import { ArrowRightIcon, CheckIcon, SparklesIcon } from "lucide-react"

import type { ComponentVariant } from "@/features/component-ui/types"
import { GlassButton } from "@/registry/animated/button/glass-button"

export function GlassButtonClear() {
  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassButton size="lg" icon={<ArrowRightIcon aria-hidden="true" />}>
        Explore Components
      </GlassButton>
    </div>
  )
}

export function GlassButtonTinted() {
  return (
    <div className="flex min-h-[240px] w-full flex-wrap items-center justify-center gap-3 p-6">
      <GlassButton
        material="tinted"
        className="bg-sky-500 text-white"
        icon={<CheckIcon aria-hidden="true" />}
        iconPosition="start"
      >
        Save Changes
      </GlassButton>
      <GlassButton
        material="tinted"
        className="bg-emerald-500 text-white"
        icon={<SparklesIcon aria-hidden="true" />}
        iconPosition="start"
      >
        Deploy Live
      </GlassButton>
    </div>
  )
}

export function GlassButtonSizes() {
  return (
    <div className="flex min-h-[240px] w-full flex-wrap items-center justify-center gap-3 p-6">
      <GlassButton size="sm">Small</GlassButton>
      <GlassButton size="md">Medium</GlassButton>
      <GlassButton size="lg">Large</GlassButton>
      <GlassButton size="xl">Extra Large</GlassButton>
    </div>
  )
}

export const GLASS_BUTTON_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-button-clear",
    title: "Clear Glass",
    description:
      "Transparent liquid glass that refracts the backdrop behind it, swells on hover, and stretches when dragged.",
    component: GlassButtonClear,
  },
  {
    id: "glass-button-tinted",
    title: "Tinted Glass",
    description:
      "Colored liquid glass painted from the button's own CSS background class with specular rim lighting.",
    component: GlassButtonTinted,
  },
  {
    id: "glass-button-sizes",
    title: "Sizes",
    description: "Calibrated pill proportions across sm, md, lg, and xl.",
    component: GlassButtonSizes,
  },
]
