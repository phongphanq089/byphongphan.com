export function TabsSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card/90 p-3 shadow-xs select-none dark:bg-neutral-950/80">
      <div className="flex items-center justify-between border-b border-border/60 pb-1">
        <span className="font-mono text-[9px] text-muted-foreground/80">
          TABS
        </span>
        <span className="size-1.5 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-1.5">
        <div className="flex items-center gap-1 rounded-lg border border-border/70 bg-muted/50 p-1">
          <span className="rounded-md bg-foreground px-2 py-0.5 text-[9px] font-medium text-background">
            Account
          </span>
          <span className="px-2 py-0.5 text-[9px] text-muted-foreground">
            Password
          </span>
          <span className="px-2 py-0.5 text-[9px] text-muted-foreground">
            Billing
          </span>
        </div>
        <div className="flex w-40 flex-col gap-1 rounded-md border border-border/60 bg-background p-2 dark:bg-muted/30">
          <div className="h-1.5 w-16 rounded-full bg-foreground/75" />
          <div className="h-1 w-full rounded-full bg-muted-foreground/35" />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[9px] text-muted-foreground/80">
        <span>Default & Line</span>
        <span className="font-medium text-primary">CSS</span>
      </div>
    </div>
  )
}

export default TabsSchematic
