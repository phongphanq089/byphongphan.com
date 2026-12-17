import { ArrowLeft, Ellipsis } from "lucide-react"

export function GlassGroupSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/75 bg-card/90 p-2.5 select-none">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/25 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-violet-400/25 blur-xl" />

      <div className="relative z-10 flex flex-1 items-center justify-center gap-1.5">
        <div className="flex size-6 items-center justify-center rounded-full border border-border/70 bg-background/80 shadow-xs">
          <ArrowLeft className="size-2.5 text-foreground/75" />
        </div>
        <div className="flex h-6 items-center gap-1.5 rounded-full border border-border/70 bg-background/90 px-2.5 shadow-xs">
          <div className="h-1.5 w-7 rounded-full bg-foreground/75" />
          <div className="h-3 w-px bg-foreground/20" />
          <div className="h-1.5 w-7 rounded-full bg-foreground/75" />
        </div>
        <div className="flex size-6 items-center justify-center rounded-full border border-border/70 bg-background/90 shadow-xs">
          <Ellipsis className="size-2.5 text-foreground/80" />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-foreground/10 pt-1 font-mono text-[8px] text-muted-foreground">
        <span>Glass Group</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
