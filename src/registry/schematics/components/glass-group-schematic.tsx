export function GlassGroupSchematic() {
  return (
    <div className="relative flex w-full max-w-[210px] items-center justify-center py-3 select-none">
      <div
        aria-hidden="true"
        className="absolute inset-x-4 h-4 rounded-sm bg-foreground/[0.08] dark:bg-white/[0.08]"
      />
      <div className="relative z-10 inline-flex items-center divide-x divide-foreground/15 overflow-hidden rounded-md border border-foreground/15 bg-background/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:divide-white/15 dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        <span className="bg-foreground/10 px-3 py-1.5 text-[11px] font-medium text-foreground">
          Day
        </span>
        <span className="px-3 py-1.5 text-[11px] text-muted-foreground">
          Week
        </span>
        <span className="px-3 py-1.5 text-[11px] text-muted-foreground">
          Month
        </span>
      </div>
    </div>
  )
}

export default GlassGroupSchematic
