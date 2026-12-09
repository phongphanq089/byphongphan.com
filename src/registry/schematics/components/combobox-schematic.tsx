export function ComboboxSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          COMBOBOX
        </span>
        <span className="size-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-1 py-1">
        <div className="flex h-5.5 w-40 items-center justify-between rounded-md border border-border bg-background px-2 dark:bg-muted/40">
          <div className="flex items-center gap-1">
            <span className="rounded-xs bg-muted px-1 py-0.5 text-[7px] font-medium text-foreground">
              React ×
            </span>
            <div className="h-1.5 w-8 rounded-full bg-muted-foreground/45" />
          </div>
          <div className="h-2 w-1.5 rounded-xs bg-muted-foreground/40" />
        </div>
        <div className="flex w-40 flex-col gap-1 rounded-md border border-border bg-background p-1.5 shadow-xs dark:bg-muted/40">
          <div className="flex items-center justify-between rounded-xs bg-muted px-1.5 py-0.5">
            <div className="h-1 w-14 rounded-full bg-foreground/80" />
            <div className="size-1.5 rounded-full bg-primary" />
          </div>
          <div className="px-1.5 py-0.5">
            <div className="h-1 w-18 rounded-full bg-muted-foreground/40" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>Search · Multi-Chips</span>
        <span className="font-medium text-primary">Base UI</span>
      </div>
    </div>
  )
}

export default ComboboxSchematic
