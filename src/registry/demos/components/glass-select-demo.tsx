import {
  GlassSelect,
  type GlassSelectOpening,
} from "@/registry/animated/glass-select"

const OPTIONS = [
  { value: "design", label: "Design Systems" },
  { value: "motion", label: "Motion Physics" },
  { value: "shaders", label: "WebGL2 Shaders" },
  { value: "disabled", label: "Disabled Option", disabled: true },
]

const OPENINGS: { opening: GlassSelectOpening; label: string }[] = [
  { opening: "stretch", label: "Stretch" },
  { opening: "morph", label: "Morph" },
  { opening: "grow", label: "Grow" },
]

export function GlassSelectDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-wrap items-center justify-center gap-8 p-6">
      {OPENINGS.map(({ opening, label }) => (
        <div key={opening} className="flex flex-col items-center gap-2">
          <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
            {label}
          </span>
          <GlassSelect
            label="Category"
            placeholder="Pick a category"
            defaultValue="design"
            options={OPTIONS}
            opening={opening}
          />
        </div>
      ))}
    </div>
  )
}
