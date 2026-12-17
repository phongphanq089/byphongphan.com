export function GlassSwitchSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/75 bg-card/90 p-2.5 select-none">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/25 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-teal-400/25 blur-xl" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-2.5">
        <div className="flex h-6 w-13 items-center justify-end rounded-full bg-primary p-0.5 shadow-inner">
          <div className="h-5 w-7 rounded-full border border-border/50 bg-primary-foreground shadow-sm" />
        </div>
        <div className="flex h-6 w-13 items-center justify-start rounded-full bg-foreground/15 p-0.5">
          <div className="h-5 w-7 rounded-full border border-border/70 bg-background/90 shadow-xs" />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-foreground/10 pt-1 font-mono text-[8px] text-muted-foreground">
        <span>Base UI Switch</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
