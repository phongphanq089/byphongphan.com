export function StatsCards01Schematic() {
  return (
    <div className="grid w-full max-w-[230px] grid-cols-2 gap-2 select-none">
      <div className="rounded-lg border border-border bg-card p-2.5">
        <div className="font-mono text-[9.5px] text-muted-foreground">
          Revenue
        </div>
        <div className="mt-1 font-mono text-sm font-semibold text-foreground">
          $100k
        </div>
      </div>
      <div className="rounded-lg border border-border bg-foreground p-2.5 text-background">
        <div className="font-mono text-[9.5px] text-background/70">
          Impressions
        </div>
        <div className="mt-1 font-mono text-sm font-semibold">37M+</div>
      </div>
    </div>
  )
}
