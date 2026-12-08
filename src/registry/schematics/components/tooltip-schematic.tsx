export function TooltipSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          TOOLTIP
        </span>
        <span className="size-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-2">
        <div className="relative rounded-md bg-foreground px-2.5 py-1 text-[9px] font-medium text-background shadow-sm">
          Add to library
          <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-foreground" />
        </div>
        <div className="h-4 w-14 rounded-md border border-border bg-background dark:bg-muted/50" />
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>4 Placements</span>
        <span className="font-medium text-primary">Base UI</span>
      </div>
    </div>
  )
}

export default TooltipSchematic
