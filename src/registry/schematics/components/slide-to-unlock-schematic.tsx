export function SlideToUnlockSchematic() {
  return (
    <div className="group relative flex h-34 w-54 items-center justify-center overflow-hidden rounded-xl border border-border/75 bg-card/90 p-3 shadow-inner select-none">
      {/* Ambient background hint */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(80px circle at center, rgba(255, 255, 255, 0.12), transparent 75%)",
        }}
      />

      {/* iOS Pill Track */}
      <div className="relative flex h-9 w-44 items-center justify-between rounded-[12px] border border-border/70 bg-muted/50 p-1 shadow-inner backdrop-blur-xs transition-colors group-hover:border-border">
        {/* Shimmering Text Line Mockup (Centered in available opening) */}
        <div className="absolute inset-y-0 right-1 left-11 flex items-center justify-center">
          <div className="h-1.5 w-18 rounded-full bg-gradient-to-r from-foreground/25 via-foreground/70 to-foreground/25 transition-opacity group-hover:opacity-60" />
        </div>

        {/* Squircle Thumb */}
        <div className="relative z-10 flex h-7 w-9 items-center justify-center rounded-[8px] bg-foreground shadow-[0_1px_4px_rgba(0,0,0,0.3)] transition-transform duration-300 ease-out group-hover:translate-x-12">
          {/* Block Arrow Icon */}
          <div className="flex items-center">
            <div className="h-1.5 w-2.5 rounded-xs bg-background" />
            <div className="size-0 border-y-[3.5px] border-l-[4px] border-y-transparent border-l-background" />
          </div>
        </div>
      </div>
    </div>
  )
}
