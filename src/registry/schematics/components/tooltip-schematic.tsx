export function TooltipSchematic() {
  return (
    <div className="flex w-full max-w-[200px] flex-col items-center gap-1.5 select-none">
      <div className="relative rounded-md bg-foreground px-2.5 py-1 text-[10px] font-medium text-background shadow-xs">
        Copy command
        <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-foreground" />
      </div>
      <span className="inline-flex h-7 items-center rounded-md border border-border bg-background px-3 text-[11px] font-medium text-foreground">
        Hover me
      </span>
    </div>
  )
}

export default TooltipSchematic
