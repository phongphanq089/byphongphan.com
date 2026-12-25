export function PopoverSchematic() {
  return (
    <div className="flex w-full max-w-[200px] flex-col items-start gap-1.5 select-none">
      <span className="inline-flex h-7 items-center rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground">
        Dimensions
      </span>
      <div className="flex w-full flex-col gap-2 rounded-lg border border-border bg-card p-2.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] text-muted-foreground">Width</span>
          <span className="rounded-sm border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-foreground">
            100%
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] text-muted-foreground">Radius</span>
          <span className="rounded-sm border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-foreground">
            6px
          </span>
        </div>
      </div>
    </div>
  )
}

export default PopoverSchematic
