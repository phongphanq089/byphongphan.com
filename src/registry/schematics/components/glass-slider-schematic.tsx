export function GlassSliderSchematic() {
  return (
    <div className="flex w-full max-w-[205px] flex-col gap-2 select-none">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">Opacity</span>
        <span className="font-mono text-foreground">72%</span>
      </div>
      <div className="relative flex h-5 items-center">
        <div className="h-2 w-full overflow-hidden rounded-full border border-foreground/15 bg-background/60 backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
          <div className="h-full w-[72%] bg-foreground/80" />
        </div>
        <span className="absolute left-[72%] size-4 -translate-x-1/2 rounded-full border border-foreground/20 bg-background shadow-sm backdrop-blur-md dark:border-white/30 dark:bg-white/90" />
      </div>
    </div>
  )
}

export default GlassSliderSchematic
