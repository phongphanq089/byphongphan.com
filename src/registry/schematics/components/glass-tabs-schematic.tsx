export function GlassTabsSchematic() {
  return (
    <div className="relative flex w-full max-w-[210px] items-center justify-center py-3 select-none">
      <div
        aria-hidden="true"
        className="absolute inset-x-4 h-4 rounded-sm bg-foreground/[0.08] dark:bg-white/[0.08]"
      />
      <div className="relative z-10 grid w-full grid-cols-3 rounded-md border border-foreground/15 bg-background/70 p-0.5 text-center text-[11px] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        <span className="rounded-sm bg-foreground/10 py-1 font-medium text-foreground">
          Preview
        </span>
        <span className="py-1 text-muted-foreground">Code</span>
        <span className="py-1 text-muted-foreground">API</span>
      </div>
    </div>
  )
}

export default GlassTabsSchematic
