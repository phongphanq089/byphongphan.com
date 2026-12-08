export function BreadcrumbSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          BREADCRUMB
        </span>
        <span className="size-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-1 items-center justify-center py-2">
        <div className="flex items-center gap-1.5 rounded-lg border border-border/70 bg-muted/50 px-2.5 py-1.5">
          <div className="h-1.5 w-7 rounded-full bg-muted-foreground/45" />
          <span className="font-mono text-[9px] text-muted-foreground/60">
            /
          </span>
          <div className="h-1.5 w-8 rounded-full bg-muted-foreground/45" />
          <span className="font-mono text-[9px] text-muted-foreground/60">
            /
          </span>
          <div className="h-1.5 w-10 rounded-full bg-foreground/85" />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>Hierarchy Trail</span>
        <span className="font-medium text-primary">Accessible</span>
      </div>
    </div>
  )
}

export default BreadcrumbSchematic
