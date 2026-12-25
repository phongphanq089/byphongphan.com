export function ScrollAreaSchematic() {
  return (
    <div className="relative flex h-28 w-full max-w-[200px] overflow-hidden rounded-lg border border-border bg-card p-2.5 select-none">
      <div className="flex flex-1 flex-col gap-2 pr-3">
        <div className="border-b border-border/60 pb-1.5 text-[11px] font-medium text-foreground">
          v2.4.0 — Latest
        </div>
        <div className="border-b border-border/60 pb-1.5 text-[11px] text-muted-foreground">
          v2.3.1 — Patch
        </div>
        <div className="border-b border-border/60 pb-1.5 text-[11px] text-muted-foreground">
          v2.3.0 — Minor
        </div>
        <div className="text-[11px] text-muted-foreground/60">
          v2.2.0 — Archive
        </div>
      </div>
      <div className="flex h-full w-1.5 flex-col justify-start rounded-full bg-muted p-[1px]">
        <div className="h-10 w-full rounded-full bg-foreground/35" />
      </div>
    </div>
  )
}

export default ScrollAreaSchematic
