export function NotFound03Schematic() {
  return (
    <div className="flex w-full max-w-[225px] flex-col gap-2 rounded-lg border border-border bg-card p-3 select-none">
      <div className="flex items-center justify-between border-b border-border pb-1.5 font-mono text-[10px]">
        <span className="text-muted-foreground">/unknown-route</span>
        <span className="text-foreground">404</span>
      </div>
      <div className="space-y-1">
        <div className="text-[11px] font-medium text-foreground">
          Route not matched
        </div>
        <div className="text-[10px] text-muted-foreground">
          Check the URL or return to index.
        </div>
      </div>
    </div>
  )
}
