export function GlassPopoverSchematic() {
  return (
    <div className="flex w-full max-w-[200px] flex-col items-start gap-1.5 select-none">
      <span className="inline-flex h-7 items-center rounded-md border border-foreground/15 bg-background/70 px-2.5 text-[11px] font-medium text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        Inspect
      </span>
      <div className="flex w-full flex-col gap-1.5 rounded-lg border border-foreground/15 bg-background/75 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        <div className="text-[11px] font-medium text-foreground">
          Refraction
        </div>
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Blur</span>
          <span className="font-mono text-foreground">16px</span>
        </div>
      </div>
    </div>
  )
}

export default GlassPopoverSchematic
