import { ArrowRight } from "lucide-react"

export function GlassButtonSchematic() {
  return (
    <div className="relative flex w-full max-w-[205px] items-center justify-center py-3 select-none">
      {/* Subtle monochrome backdrop strip to reveal frosted translucency */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 h-4 rounded-sm bg-foreground/[0.08] dark:bg-white/[0.08]"
      />
      <div className="relative z-10 flex items-center gap-2">
        <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-foreground/15 bg-background/65 px-3 text-xs font-medium text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
          Glass Action
          <ArrowRight className="size-3" />
        </span>
        <span className="inline-flex h-8 items-center rounded-md border border-foreground/15 bg-foreground/85 px-2.5 text-xs font-medium text-background backdrop-blur-md">
          Solid
        </span>
      </div>
    </div>
  )
}

export default GlassButtonSchematic
