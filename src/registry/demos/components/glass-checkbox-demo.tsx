import { useState } from "react"

import { GlassCheckbox } from "@/registry/animated/glass-checkbox"

export function GlassCheckboxDemo() {
  const [checked, setChecked] = useState(true)
  const [items, setItems] = useState([true, false, true])

  const allChecked = items.every(Boolean)
  const someChecked = items.some(Boolean) && !allChecked

  return (
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-8 p-6">
      {/* Default */}
      <GlassCheckbox
        checked={checked}
        onCheckedChange={setChecked}
        label="Enable WebGL2 refraction"
        description="Renders a refracting glass cap over the recessed box."
      />

      <div className="grid w-full grid-cols-1 gap-8 border-t border-border/60 pt-6 sm:grid-cols-2">
        {/* Shapes & Sizes */}
        <div className="flex flex-col items-start gap-3.5">
          <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
            Shapes & Sizes
          </span>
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

        {/* Indeterminate */}
        <div className="flex flex-col items-start gap-3">
          <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
            Indeterminate State
          </span>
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
                  setItems((prev) =>
                    prev.map((v, idx) => (idx === i ? next : v))
                  )
                }
                label={perm}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
