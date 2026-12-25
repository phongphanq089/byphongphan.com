export function ElasticSliderSchematic() {
  return (
    <div className="flex w-full max-w-[205px] flex-col gap-2 select-none">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">Volume</span>
        <span className="font-mono text-foreground">64%</span>
      </div>
      <div className="relative flex h-5 items-center">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[64%] bg-foreground" />
        </div>
        <span className="absolute left-[64%] size-3.5 -translate-x-1/2 rounded-full border-2 border-foreground bg-background shadow-xs" />
      </div>
    </div>
  )
}

export default ElasticSliderSchematic
