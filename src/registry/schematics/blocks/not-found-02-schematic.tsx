export function NotFound02Schematic() {
  return (
    <div className="flex w-full max-w-[225px] items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5 select-none">
      <div className="space-y-1 text-left">
        <span className="font-mono text-[10px] text-muted-foreground">
          ERROR 404
        </span>
        <div className="text-xs font-medium text-foreground">Lost in space</div>
        <span className="inline-flex h-5 items-center rounded-sm border border-border px-2 text-[9.5px] text-foreground">
          Return
        </span>
      </div>
      <span className="font-mono text-2xl font-bold tracking-tighter text-foreground/20">
        404
      </span>
    </div>
  )
}
