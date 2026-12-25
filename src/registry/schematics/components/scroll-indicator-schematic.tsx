export function ScrollIndicatorSchematic() {
  return (
    <div className="flex h-26 w-full max-w-[205px] flex-col overflow-hidden rounded-lg border border-border bg-card select-none">
      <div className="h-[2.5px] w-full bg-muted">
        <div className="h-full w-3/5 bg-foreground" />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-2 p-3.5">
        <div className="h-2 w-24 rounded-sm bg-foreground/80" />
        <div className="h-1.5 w-full rounded-sm bg-muted-foreground/30" />
        <div className="h-1.5 w-5/6 rounded-sm bg-muted-foreground/25" />
        <div className="h-1.5 w-2/3 rounded-sm bg-muted-foreground/20" />
      </div>
    </div>
  )
}

export default ScrollIndicatorSchematic
