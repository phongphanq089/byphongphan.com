import { ChevronDown, ChevronRight } from "lucide-react"

export function GlassDropdownMenuSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-foreground/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/25 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-emerald-400/25 blur-xl" />

      {/* Liquid Glass Pill Trigger */}
      <div className="relative z-10 flex h-6 w-28 items-center justify-between self-center rounded-full border border-foreground/15 bg-background/80 px-2.5 shadow-xs backdrop-blur-md dark:border-white/25 dark:bg-white/10">
        <div className="h-1.5 w-12 rounded-full bg-foreground/75" />
        <ChevronDown className="size-2.5 text-foreground/60" />
      </div>

      {/* Frosted Liquid Popup Menu Surface */}
      <div className="relative z-10 flex flex-col gap-1 rounded-2xl border border-foreground/15 bg-background/80 p-1.5 shadow-md backdrop-blur-xl dark:border-white/20 dark:bg-white/10">
        <div className="flex items-center justify-between rounded-xl bg-foreground/10 px-2 py-1">
          <div className="h-1.5 w-14 rounded-full bg-foreground/85" />
          <span className="font-mono text-[7px] text-foreground/55">⌘K</span>
        </div>

        <div className="flex items-center justify-between rounded-xl px-2 py-0.5">
          <div className="h-1.5 w-11 rounded-full bg-foreground/35" />
          <ChevronRight className="size-2.5 text-foreground/45" />
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-foreground/10 pt-1 font-mono text-[8px] text-muted-foreground">
        <span>Base UI Menu</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
