import { GlassSelect } from "@/registry/animated/glass-select"

const OPTIONS = [
  { value: "design", label: "Design Systems" },
  { value: "motion", label: "Motion Physics" },
  { value: "shaders", label: "WebGL2 Shaders" },
  { value: "disabled", label: "Disabled Option", disabled: true },
]

const SIZES: { size: "sm" | "default" | "lg"; label: string }[] = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
]

export function GlassSelectDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-wrap items-center justify-center gap-8 p-6">
      {SIZES.map(({ size, label }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
            {label}
          </span>
          <GlassSelect
            label="Category"
            placeholder="Pick a category"
            defaultValue="design"
            options={OPTIONS}
            size={size}
          />
        </div>
      ))}
    </div>
  )
}
