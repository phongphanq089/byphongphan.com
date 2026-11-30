import { ArrowLeft, Ellipsis } from "lucide-react"

export function GlassGroupSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/20 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-violet-400/20 blur-xl" />

      <div className="relative z-10 flex flex-1 items-center justify-center gap-1.5">
        <div className="flex size-6 items-center justify-center rounded-full border border-white/25 bg-white/10">
          <ArrowLeft className="size-2.5 text-white/80" />
        </div>
        <div className="flex h-6 items-center gap-1.5 rounded-full border border-white/30 bg-white/80 px-2.5 shadow-sm">
          <div className="h-1.5 w-7 rounded-full bg-neutral-800/80" />
          <div className="h-3 w-px bg-neutral-800/20" />
          <div className="h-1.5 w-7 rounded-full bg-neutral-800/80" />
        </div>
        <div className="flex size-6 items-center justify-center rounded-full border border-white/30 bg-white/80">
          <Ellipsis className="size-2.5 text-neutral-800" />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-1 font-mono text-[8px] text-muted-foreground/60">
        <span>Glass Group</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
