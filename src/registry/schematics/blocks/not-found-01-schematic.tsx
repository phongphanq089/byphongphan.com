export function NotFound01Schematic() {
  return (
    <div className="flex w-full max-w-[220px] flex-col items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-3.5 text-center select-none">
      <span className="font-mono text-xl font-bold tracking-tight text-foreground">
        404
      </span>
      <span className="text-[11px] text-muted-foreground">Page not found</span>
      <span className="mt-0.5 inline-flex h-6 items-center rounded-md bg-foreground px-2.5 text-[10px] font-medium text-background">
        Back home
      </span>
    </div>
  )
}
