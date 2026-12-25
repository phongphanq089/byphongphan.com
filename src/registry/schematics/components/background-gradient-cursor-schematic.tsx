import { MousePointer2 } from "lucide-react"

export function BackgroundGradientCursorSchematic() {
  return (
    <div className="relative flex h-26 w-full max-w-[205px] items-center justify-center overflow-hidden rounded-lg border border-border bg-card select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_50%,color-mix(in_srgb,var(--foreground)_14%,transparent),transparent_65%)]"
      />
      <MousePointer2
        className="relative z-10 size-4 fill-foreground text-foreground"
        strokeWidth={1.5}
      />
    </div>
  )
}

export default BackgroundGradientCursorSchematic
