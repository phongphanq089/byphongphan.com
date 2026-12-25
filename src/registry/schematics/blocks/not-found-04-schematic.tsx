export function NotFound04Schematic() {
  return (
    <div className="flex w-full max-w-[225px] flex-col items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-center select-none">
      <div className="flex items-center gap-1.5 font-mono text-lg font-bold tracking-tight text-foreground">
        <span>4</span>
        <span className="inline-flex size-5 items-center justify-center rounded-sm border border-border bg-muted text-xs">
          0
        </span>
        <span>4</span>
      </div>
      <span className="text-[10.5px] text-muted-foreground">
        Nothing at this address
      </span>
    </div>
  )
}
