export function TimeScrubberSchematic() {
  return (
    <div className="flex w-full max-w-[210px] flex-col items-center gap-2.5 select-none">
      <span className="font-mono text-sm font-semibold tracking-tight text-foreground tabular-nums">
        12:48:00
      </span>
      <div className="relative flex h-6 w-full items-end justify-between border-b border-border px-1">
        {Array.from({ length: 17 }, (_, i) => (
          <span
            key={i}
            className={
              i % 4 === 0 ? "h-3 w-px bg-foreground/50" : "h-1.5 w-px bg-border"
            }
          />
        ))}
        <span className="absolute top-0 bottom-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-foreground" />
      </div>
    </div>
  )
}

export default TimeScrubberSchematic
