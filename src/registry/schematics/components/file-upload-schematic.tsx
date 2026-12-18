export function FileUploadSchematic() {
  return (
    <div className="group relative flex h-34 w-54 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-border/75 bg-card/90 p-3.5 shadow-inner select-none">
      {/* Mini dropzone */}
      <div className="flex h-12 w-full items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/30 transition-colors group-hover:border-violet-500/50">
        <div className="size-4 rounded-md border border-border/70 bg-muted/50 transition-transform duration-300 group-hover:-translate-y-0.5" />
      </div>

      {/* Mini dot-matrix progress pill */}
      <div className="flex h-5 w-full items-center gap-[3px] overflow-hidden rounded-full border border-border/70 bg-muted/80 px-2">
        {Array.from({ length: 18 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-[2px]">
            <span
              className={`size-[2px] rounded-[0.5px] ${
                i < 11 ? "bg-violet-400" : "bg-foreground/20"
              }`}
            />
            <span
              className={`size-[2px] rounded-[0.5px] ${
                i < 11 ? "bg-violet-500/80" : "bg-foreground/15"
              }`}
            />
            <span
              className={`size-[2px] rounded-[0.5px] ${
                i < 10 ? "bg-violet-400/90" : "bg-foreground/20"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
