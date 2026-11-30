export function GlassPopoverSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      {/* Ambient backdrop gradient for glass refraction */}
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-amber-400/20 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-sky-400/20 blur-xl" />

      {/* Frosted Morphing Popover Surface */}
      <div className="relative z-10 flex flex-col gap-1.5 rounded-2xl border border-white/20 bg-white/10 p-2 shadow-lg backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="h-1.5 w-14 rounded-full bg-white/85" />
          <div className="size-2 rounded-full bg-white/30" />
        </div>
        <div className="h-1 w-24 rounded-full bg-white/40" />
        <div className="mt-1 flex gap-1">
          <div className="h-4 flex-1 rounded-full bg-white/15" />
          <div className="h-4 flex-1 rounded-full bg-primary/70" />
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-1 font-mono text-[8px] text-muted-foreground/60">
        <span>Base UI Popover</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
