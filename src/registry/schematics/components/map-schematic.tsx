export function MapSchematic() {
  return (
    <div className="relative h-28 w-full max-w-[210px] overflow-hidden rounded-lg border border-border bg-card select-none">
      {/* Subtle grid streets */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60"
      />
      {/* Diagonal avenue */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 -left-4 h-px w-[125%] -rotate-12 bg-foreground/20"
      />
      {/* Center location pin */}
      <div className="relative z-10 flex h-full items-center justify-center">
        <div className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 shadow-xs">
          <span className="size-2 rounded-full bg-foreground" />
          <span className="font-mono text-[10px] text-foreground">
            10.77°N, 106.70°E
          </span>
        </div>
      </div>
    </div>
  )
}

export default MapSchematic
