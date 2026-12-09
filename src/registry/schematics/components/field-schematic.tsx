export function FieldSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          FIELD
        </span>
        <span className="size-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1 py-1.5">
        <div className="h-1.5 w-12 rounded-full bg-foreground/80" />
        <div className="h-5 w-full rounded-md border border-border bg-background dark:bg-muted/40" />
        <div className="h-1 w-28 rounded-full bg-muted-foreground/40" />
        <div className="mt-1 flex items-center justify-between rounded-md border border-border/70 bg-muted/35 px-2 py-1">
          <div className="h-1 w-16 rounded-full bg-muted-foreground/50" />
          <div className="flex h-2.5 w-4.5 items-center justify-end rounded-full bg-foreground/80 px-0.5">
            <div className="size-1.5 rounded-full bg-background" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>Label · Desc · Error</span>
        <span className="font-medium text-primary">Layout</span>
      </div>
    </div>
  )
}

export default FieldSchematic
