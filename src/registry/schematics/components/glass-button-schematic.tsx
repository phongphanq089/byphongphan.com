import { ArrowRight } from "lucide-react"

export function GlassButtonSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-foreground/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/25 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-indigo-400/25 blur-xl" />

      {/* Centered Liquid Glass Pill Button */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-2">
        <div className="flex h-8 items-center gap-2 rounded-full border border-foreground/20 bg-background/80 px-4 shadow-sm backdrop-blur-md dark:border-white/30 dark:bg-white/15">
          <div className="h-1.5 w-14 rounded-full bg-foreground/80" />
          <ArrowRight className="size-3 text-foreground/70" />
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-4 w-12 rounded-full border border-foreground/15 bg-background/60 dark:bg-white/10" />
          <div className="h-4 w-12 rounded-full bg-sky-500/80" />
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-foreground/10 pt-1 font-mono text-[8px] text-muted-foreground">
        <span>Base UI Button</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
