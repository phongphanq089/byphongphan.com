export function GlassSliderSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-foreground/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/25 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-cyan-400/25 blur-xl" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-1">
        <div className="h-1.5 w-12 rounded-full bg-foreground/65" />
        <span className="font-mono text-[8px] text-foreground/60">68%</span>
      </div>

      {/* Track + Liquid Glass Pill Thumb */}
      <div className="relative z-10 flex flex-1 items-center px-1">
        <div className="relative h-2 w-full rounded-full bg-foreground/15">
          <div className="h-full w-2/3 rounded-full bg-sky-500" />
          <div className="absolute top-1/2 left-2/3 flex h-5 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/20 bg-background/90 shadow-md backdrop-blur-md dark:border-white/40 dark:bg-white/25">
            <div className="h-1 w-4 rounded-full bg-foreground/35 dark:bg-white/60" />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-foreground/10 pt-1 font-mono text-[8px] text-muted-foreground">
        <span>Base UI Slider</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
