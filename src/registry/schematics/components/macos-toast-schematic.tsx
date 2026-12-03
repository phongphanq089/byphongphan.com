export function MacOSToastSchematic() {
  return (
    <div className="group relative flex h-34 w-54 items-center justify-center overflow-hidden rounded-xl border border-zinc-900/10 bg-zinc-900/[0.02] p-3 select-none dark:border-white/10 dark:bg-white/[0.03]">
      <div className="relative flex w-44 flex-col items-center">
        {/* Rear stacked plate 2 */}
        <div className="h-3 w-36 translate-y-2 rounded-t-lg border border-b-0 border-zinc-900/10 bg-zinc-900/[0.04] transition-transform duration-300 group-hover:translate-y-1 dark:border-white/10 dark:bg-white/[0.04]" />
        {/* Rear stacked plate 1 */}
        <div className="h-3 w-40 translate-y-1 rounded-t-lg border border-b-0 border-zinc-900/15 bg-zinc-900/[0.06] transition-transform duration-300 group-hover:translate-y-0.5 dark:border-white/15 dark:bg-white/[0.06]" />
        {/* Front zero-bleed glass card */}
        <div className="relative z-10 flex w-44 items-center gap-2.5 rounded-xl border border-zinc-900/15 bg-white/90 px-2.5 py-2 shadow-sm backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5 dark:border-white/15 dark:bg-zinc-900/90">
          <div className="size-6 shrink-0 rounded-[7px] bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-xs" />
          <div className="flex flex-1 flex-col gap-1">
            <div className="h-1.5 w-20 rounded-full bg-zinc-900/45 dark:bg-white/55" />
            <div className="h-1 w-24 rounded-full bg-zinc-900/20 dark:bg-white/25" />
          </div>
        </div>
      </div>
    </div>
  )
}
