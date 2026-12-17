export function MacOSToastSchematic() {
  return (
    <div className="group relative flex h-34 w-54 items-center justify-center overflow-hidden rounded-xl border border-border/75 bg-card/90 p-3 select-none">
      <div className="relative flex w-44 flex-col items-center">
        {/* Rear stacked plate 2 */}
        <div className="h-3 w-36 translate-y-2 rounded-t-lg border border-b-0 border-border/60 bg-muted/30 transition-transform duration-300 group-hover:translate-y-1" />
        {/* Rear stacked plate 1 */}
        <div className="h-3 w-40 translate-y-1 rounded-t-lg border border-b-0 border-border/70 bg-muted/50 transition-transform duration-300 group-hover:translate-y-0.5" />
        {/* Front zero-bleed glass card */}
        <div className="relative z-10 flex w-44 items-center gap-2.5 rounded-xl border border-border/70 bg-background/90 px-2.5 py-2 shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="size-6 shrink-0 rounded-[7px] bg-gradient-to-b from-primary/80 to-primary shadow-xs" />
          <div className="flex flex-1 flex-col gap-1">
            <div className="h-1.5 w-20 rounded-full bg-foreground/45" />
            <div className="h-1 w-24 rounded-full bg-foreground/20" />
          </div>
        </div>
      </div>
    </div>
  )
}
