import { useState } from "react"

import type { ComponentVariant } from "@/features/component-ui/types"
import { GlassCheckbox } from "@/registry/animated/glass-checkbox"

export function GlassCheckboxDefault() {
  const [checked, setChecked] = useState(true)

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassCheckbox
        checked={checked}
        onCheckedChange={setChecked}
        label="Enable WebGL2 refraction"
        description="Renders a refracting glass cap over the recessed box."
      />
    </div>
  )
}

export function GlassCheckboxShapesSizes() {
  return (
    <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 p-6">
      <GlassCheckbox defaultChecked size="sm" label="Small (18px)" />
      <GlassCheckbox defaultChecked size="md" label="Medium (22px)" />
      <GlassCheckbox defaultChecked size="lg" label="Large (28px)" />
      <GlassCheckbox
        defaultChecked
        shape="circle"
        size="md"
        color="#10b981"
        label="Circle Emerald"
      />
    </div>
  )
}

export function GlassCheckboxIndeterminate() {
  const [items, setItems] = useState([true, false, true])
  const allChecked = items.every(Boolean)
  const someChecked = items.some(Boolean) && !allChecked

  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <div className="flex flex-col gap-3">
        <GlassCheckbox
          checked={allChecked}
          indeterminate={someChecked}
          onCheckedChange={(next) => setItems([next, next, next])}
          label="Select all permissions"
        />
        <div className="flex flex-col gap-2.5 ps-7">
          {["Read", "Write", "Deploy"].map((perm, i) => (
            <GlassCheckbox
              key={perm}
              size="sm"
              checked={items[i]}
              onCheckedChange={(next) =>
                setItems((prev) => prev.map((v, idx) => (idx === i ? next : v)))
              }
              label={perm}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export const GLASS_CHECKBOX_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-checkbox-default",
    title: "Default",
    description:
      "Refracting glass cap over a recessed well with animated stroke check.",
    component: GlassCheckboxDefault,
  },
  {
    id: "glass-checkbox-shapes-sizes",
    title: "Shapes & Sizes",
    description:
      "Calibrated 18px, 22px, and 28px boxes with rounded or circle geometry.",
    component: GlassCheckboxShapesSizes,
  },
  {
    id: "glass-checkbox-indeterminate",
    title: "Indeterminate State",
    description:
      "Supports mixed parent selection with animated horizontal dash mark.",
    component: GlassCheckboxIndeterminate,
  },
]
