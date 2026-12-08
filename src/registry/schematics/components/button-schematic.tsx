export function ButtonSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          BUTTON
        </span>
        <span className="size-1.5 rounded-full bg-primary" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 items-center rounded-md bg-foreground px-2.5 text-[9px] font-medium text-background">
            Primary
          </span>
          <span className="inline-flex h-5 items-center rounded-md border border-border bg-background px-2.5 text-[9px] font-medium text-foreground">
            Outline
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 items-center rounded-md bg-muted px-2 text-[9px] text-muted-foreground">
            Secondary
          </span>
          <span className="inline-flex h-5 items-center rounded-md px-2 text-[9px] text-muted-foreground">
            Ghost
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>6 Variants · 8 Sizes</span>
        <span className="font-medium text-primary">Core</span>
      </div>
    </div>
  )
}

export default ButtonSchematic
