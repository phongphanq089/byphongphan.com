export function SheetSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          SHEET
        </span>
        <span className="size-1.5 rounded-full bg-primary/80" />
      </div>

      <div className="relative my-1.5 flex flex-1 overflow-hidden rounded-md border border-border/70 bg-muted/35">
        <div className="flex-1 p-2">
          <div className="h-1 w-10 rounded-full bg-muted-foreground/35" />
          <div className="mt-1.5 h-1 w-14 rounded-full bg-muted-foreground/25" />
        </div>
        <div className="flex w-20 flex-col justify-between border-l border-border bg-background p-2 dark:bg-muted/50">
          <div className="flex items-center justify-between">
            <div className="h-1.5 w-8 rounded-full bg-foreground/80" />
            <div className="size-2 rounded-xs border border-border" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="h-1 w-full rounded-full bg-muted-foreground/40" />
            <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
          </div>
          <div className="h-2.5 w-full rounded-sm bg-foreground/85" />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>4 Edge Sides</span>
        <span className="font-medium text-primary">Base UI</span>
      </div>
    </div>
  )
}

export default SheetSchematic
