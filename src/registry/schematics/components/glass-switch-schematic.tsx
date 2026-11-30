export function GlassSwitchSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/20 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-emerald-400/20 blur-xl" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-2.5">
        <div className="flex h-6 w-13 items-center justify-end rounded-full bg-sky-500/80 p-0.5 shadow-inner">
          <div className="h-5 w-7 rounded-full border border-white/40 bg-white/85 shadow-md" />
        </div>
        <div className="flex h-6 w-13 items-center justify-start rounded-full bg-white/15 p-0.5">
          <div className="h-5 w-7 rounded-full border border-white/30 bg-white/75" />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-1 font-mono text-[8px] text-muted-foreground/60">
        <span>Base UI Switch</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
