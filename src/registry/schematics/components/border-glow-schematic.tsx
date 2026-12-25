export function BorderGlowSchematic() {
  return (
    <div className="relative flex h-26 w-full max-w-[205px] flex-col justify-between overflow-hidden rounded-lg border border-border bg-card p-3.5 select-none">
      {/* Crisp top-edge directional highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-foreground/75 to-transparent"
      />
      <div className="text-xs font-medium text-foreground">Surface</div>
      <div className="space-y-1.5">
        <div className="h-1.5 w-3/4 rounded-sm bg-muted-foreground/30" />
        <div className="h-1.5 w-1/2 rounded-sm bg-muted-foreground/20" />
      </div>
    </div>
  )
}

export default BorderGlowSchematic
