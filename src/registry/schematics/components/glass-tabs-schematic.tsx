export function GlassTabsSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/20 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-violet-400/20 blur-xl" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-2">
        <div className="flex items-center gap-1 rounded-full border border-white/25 bg-white/10 p-1 backdrop-blur-md">
          <div className="h-4 w-12 rounded-full bg-white/80 shadow-xs" />
          <div className="h-4 w-12 rounded-full" />
          <div className="h-4 w-12 rounded-full" />
        </div>
        <div className="h-10 w-40 rounded-xl border border-white/15 bg-white/5 p-2">
          <div className="h-1.5 w-20 rounded-full bg-white/40" />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-1 font-mono text-[8px] text-muted-foreground/60">
        <span>Base UI Tabs</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
