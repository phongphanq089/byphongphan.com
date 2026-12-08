export function DialogSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          DIALOG / MODAL
        </span>
        <span className="size-1.5 rounded-full bg-primary/80" />
      </div>

      <div className="flex flex-1 items-center justify-center py-1.5">
        <div className="flex w-40 flex-col gap-2 rounded-lg border border-border bg-background p-2.5 shadow-sm dark:bg-muted/40">
          <div className="flex items-center justify-between">
            <div className="h-1.5 w-14 rounded-full bg-foreground/75" />
            <div className="size-2.5 rounded-xs border border-border" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="h-1 w-full rounded-full bg-muted-foreground/35" />
            <div className="h-1 w-24 rounded-full bg-muted-foreground/25" />
          </div>
          <div className="flex justify-end gap-1 pt-0.5">
            <div className="h-3 w-8 rounded-sm border border-border bg-muted/60" />
            <div className="h-3 w-9 rounded-sm bg-foreground/85" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>Modal Overlay</span>
        <span className="font-medium text-primary">Base UI</span>
      </div>
    </div>
  )
}

export default DialogSchematic
