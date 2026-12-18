export function SpotlightCardSchematic() {
  return (
    <div className="group relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/75 bg-card/90 p-3 shadow-inner select-none">
      {/* 1. Ambient Spotlight Wash (Quầng sáng chiếu rọi bên trong mặt thẻ) */}
      <div
        className="pointer-events-none absolute inset-0 transition-transform duration-500 group-hover:scale-105"
        style={{
          background:
            "radial-gradient(95px circle at 82% 22%, rgba(161, 161, 170, 0.22), transparent 75%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 hidden transition-transform duration-500 group-hover:scale-105 dark:block"
        style={{
          background:
            "radial-gradient(95px circle at 82% 22%, rgba(255, 255, 255, 0.16), transparent 75%)",
        }}
      />

      {/* 2. Top Header */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="size-2 rounded-full bg-foreground/45" />
          <div className="h-1.5 w-10 rounded-full bg-foreground/30" />
        </div>

        {/* Simulated Cursor / Spotlight Center */}
        <div className="relative flex items-center justify-center">
          <div className="absolute size-4 rounded-full bg-primary/20 blur-[2px]" />
          <div className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary)]" />
        </div>
      </div>

      {/* 3. Center Content Placeholder (Sáng hơn ở phía gần Spotlight) */}
      <div className="relative z-10 flex flex-col gap-1.5 py-1">
        <div className="h-1.5 w-full rounded-xs bg-gradient-to-r from-foreground/20 via-foreground/35 to-foreground/55" />
        <div className="h-1.5 w-4/5 rounded-xs bg-foreground/20" />
      </div>

      {/* 4. Footer Bar */}
      <div className="relative z-10 flex items-center justify-between border-t border-border/60 pt-1.5">
        <div className="h-1 w-8 rounded-full bg-foreground/20" />
        <div className="h-2.5 w-6 rounded-xs border border-border/70 bg-muted/50" />
      </div>

      {/* 5. Glowing Border Highlight tại góc chiếu sáng */}
      <div className="pointer-events-none absolute inset-0 rounded-xl border border-foreground/40 [mask-image:radial-gradient(circle_at_top_right,black_25%,transparent_65%)]" />
    </div>
  )
}
