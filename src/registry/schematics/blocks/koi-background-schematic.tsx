export function KoiBackgroundSchematic() {
  return (
    <div className="relative flex h-24 w-full max-w-[225px] items-center justify-center overflow-hidden rounded-lg border border-border bg-card select-none">
      <svg
        aria-hidden="true"
        viewBox="0 0 220 96"
        className="absolute inset-0 size-full text-foreground/20"
        fill="none"
      >
        <path
          d="M20 62 C70 28, 140 72, 200 34"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <circle cx="136" cy="52" r="4" fill="currentColor" />
      </svg>
      <span className="relative z-10 rounded-md border border-border bg-background/85 px-2.5 py-1 font-mono text-[10px] text-foreground">
        Koi Canvas
      </span>
    </div>
  )
}
