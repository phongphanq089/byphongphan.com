export function InputSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          INPUT
        </span>
        <span className="size-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-2">
        <div className="flex h-6 w-40 items-center gap-1.5 rounded-md border border-border bg-background px-2 dark:bg-muted/40">
          <div className="h-1.5 w-20 rounded-full bg-foreground/75" />
          <span className="h-3 w-px animate-pulse bg-primary" />
        </div>
        <div className="flex h-5 w-40 items-center rounded-md border border-border/60 bg-muted/40 px-2">
          <div className="h-1.5 w-14 rounded-full bg-muted-foreground/45" />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>3 Sizes · Validation</span>
        <span className="font-medium text-primary">Base UI</span>
      </div>
    </div>
  )
}

export default InputSchematic
