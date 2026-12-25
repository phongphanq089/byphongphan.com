export function GlassSwitchSchematic() {
  return (
    <div className="flex w-full max-w-[195px] flex-col gap-2.5 select-none">
      <div className="flex items-center justify-between rounded-md border border-foreground/15 bg-background/70 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        <span className="text-xs font-medium text-foreground">WebGL2</span>
        <span className="flex h-5 w-9 items-center justify-end rounded-full bg-foreground p-0.5">
          <span className="size-4 rounded-full bg-background" />
        </span>
      </div>
      <div className="flex items-center justify-between rounded-md border border-border/70 bg-background/40 px-3 py-2 backdrop-blur-md dark:bg-white/[0.03]">
        <span className="text-xs text-muted-foreground">Reduced</span>
        <span className="flex h-5 w-9 items-center justify-start rounded-full border border-foreground/20 bg-muted p-0.5">
          <span className="size-4 rounded-full bg-foreground/50" />
        </span>
      </div>
    </div>
  )
}

export default GlassSwitchSchematic
