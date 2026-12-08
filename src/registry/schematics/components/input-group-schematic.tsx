export function InputGroupSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          INPUT GROUP
        </span>
        <span className="size-1.5 rounded-full bg-primary/80" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-2">
        <div className="flex h-6 w-42 items-center justify-between rounded-md border border-border bg-background px-2 dark:bg-muted/40">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[8px] text-muted-foreground">
              https://
            </span>
            <div className="h-1.5 w-14 rounded-full bg-foreground/75" />
          </div>
          <span className="rounded-xs border border-border/80 bg-muted/60 px-1 py-0.5 font-mono text-[7px] text-muted-foreground">
            ⌘K
          </span>
        </div>

        <div className="flex h-5 w-42 items-center justify-between rounded-md border border-border/70 bg-muted/35 px-2">
          <div className="h-1.5 w-18 rounded-full bg-muted-foreground/45" />
          <div className="h-3 w-7 rounded-xs bg-foreground/80" />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>Inline & Block Addons</span>
        <span className="font-medium text-primary">Composed</span>
      </div>
    </div>
  )
}

export default InputGroupSchematic
