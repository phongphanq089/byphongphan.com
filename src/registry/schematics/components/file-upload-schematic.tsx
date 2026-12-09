export function FileUploadSchematic() {
  return (
    <div className="group relative flex h-34 w-54 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-zinc-900/10 bg-zinc-900/[0.02] p-3.5 shadow-inner select-none dark:border-white/10 dark:bg-white/[0.03]">
      {/* Mini dropzone */}
      <div className="flex h-12 w-full items-center justify-center rounded-lg border border-dashed border-zinc-900/20 bg-zinc-900/[0.02] transition-colors group-hover:border-violet-500/50 dark:border-white/15 dark:bg-white/[0.02]">
        <div className="size-4 rounded-md border border-zinc-900/20 bg-zinc-900/5 transition-transform duration-300 group-hover:-translate-y-0.5 dark:border-white/20 dark:bg-white/10" />
      </div>

      {/* Mini dot-matrix progress pill */}
      <div className="flex h-5 w-full items-center gap-[3px] overflow-hidden rounded-full border border-zinc-900/15 bg-zinc-950/90 px-2 dark:border-white/15">
        {Array.from({ length: 18 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-[2px]">
            <span
              className={`size-[2px] rounded-[0.5px] ${
                i < 11 ? "bg-violet-400" : "bg-white/15"
              }`}
            />
            <span
              className={`size-[2px] rounded-[0.5px] ${
                i < 11 ? "bg-violet-500/80" : "bg-white/10"
              }`}
            />
            <span
              className={`size-[2px] rounded-[0.5px] ${
                i < 10 ? "bg-violet-400/90" : "bg-white/15"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
