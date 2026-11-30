export function GlassRadioSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/20 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-violet-400/20 blur-xl" />

      <div className="relative z-10 flex flex-1 flex-col justify-center gap-2.5 px-2">
        <div className="flex items-center gap-2.5">
          <div className="flex size-5 items-center justify-center rounded-full border border-white/40 bg-sky-500/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
            <div className="size-2 rounded-full bg-white" />
          </div>
          <div className="h-1.5 w-22 rounded-full bg-white/80" />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="size-5 rounded-full border border-white/25 bg-white/10 backdrop-blur-md" />
          <div className="h-1.5 w-16 rounded-full bg-white/40" />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-1 font-mono text-[8px] text-muted-foreground/60">
        <span>Base UI Radio</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
