export function SpotlightCardSchematic() {
  return (
    <div className="relative flex h-26 w-full max-w-[205px] flex-col justify-between overflow-hidden rounded-lg border border-border bg-card p-3.5 select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_20%_20%,color-mix(in_srgb,var(--foreground)_10%,transparent),transparent_70%)]"
      />
      <div className="relative z-10 text-xs font-medium text-foreground">
        Spotlight
      </div>
      <div className="relative z-10 space-y-1.5">
        <div className="h-1.5 w-4/5 rounded-sm bg-muted-foreground/30" />
        <div className="h-1.5 w-3/5 rounded-sm bg-muted-foreground/20" />
      </div>
    </div>
  )
}

export default SpotlightCardSchematic
