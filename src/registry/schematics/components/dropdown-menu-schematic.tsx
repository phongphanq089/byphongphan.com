export function DropdownMenuSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          DROPDOWN MENU
        </span>
        <span className="size-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-1 py-1">
        <div className="h-3.5 w-16 rounded-md border border-border bg-background dark:bg-muted/50" />
        <div className="flex w-28 flex-col gap-1 rounded-md border border-border bg-background p-1.5 shadow-xs dark:bg-muted/40">
          <div className="flex items-center justify-between rounded-xs bg-muted px-1.5 py-0.5">
            <div className="h-1 w-10 rounded-full bg-foreground/80" />
            <div className="h-1 w-3 rounded-full bg-muted-foreground/60" />
          </div>
          <div className="flex items-center justify-between px-1.5 py-0.5">
            <div className="h-1 w-12 rounded-full bg-muted-foreground/45" />
            <div className="h-1 w-3 rounded-full bg-muted-foreground/35" />
          </div>
          <div className="flex items-center justify-between px-1.5 py-0.5">
            <div className="h-1 w-8 rounded-full bg-muted-foreground/45" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>Submenus & Shortcuts</span>
        <span className="font-medium text-primary">Base UI</span>
      </div>
    </div>
  )
}

export default DropdownMenuSchematic
