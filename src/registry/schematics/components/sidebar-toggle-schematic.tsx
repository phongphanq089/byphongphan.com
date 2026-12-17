export function SidebarToggleSchematic() {
  return (
    <div className="group relative flex h-34 w-54 items-center justify-center overflow-hidden rounded-xl border border-border/75 bg-card/90 p-3 shadow-inner select-none">
      <div className="relative flex size-14 items-center justify-center rounded-xl border border-border/70 bg-muted/50 transition-transform duration-300 group-hover:scale-105">
        {/* Outer SVG frame */}
        <div className="relative flex h-7 w-8 items-center rounded-md border-2 border-foreground/70 p-1">
          {/* Animated sidebar panel */}
          <div className="flex h-full w-2.5 flex-col justify-center gap-0.5 rounded-[2px] bg-primary/40 px-0.5 transition-all duration-300 group-hover:w-1.5">
            <div className="h-[1.5px] w-full rounded-full bg-foreground/80 transition-opacity duration-200 group-hover:opacity-0" />
            <div className="h-[1.5px] w-2/3 rounded-full bg-foreground/80 transition-opacity duration-200 group-hover:opacity-0" />
            <div className="h-[1.5px] w-full rounded-full bg-foreground/80 transition-opacity duration-200 group-hover:opacity-0" />
          </div>
          {/* Content lines */}
          <div className="flex flex-1 flex-col justify-center gap-1 pl-1">
            <div className="h-[1.5px] w-full rounded-full bg-foreground/30 transition-all duration-300 group-hover:bg-foreground/60" />
            <div className="h-[1.5px] w-3/4 rounded-full bg-foreground/20 transition-all duration-300 group-hover:bg-foreground/45" />
          </div>
        </div>
      </div>
    </div>
  )
}
