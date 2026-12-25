export function CardSchematic() {
  return (
    <div className="flex w-full max-w-[205px] flex-col gap-2.5 rounded-lg border border-border bg-card p-3.5 shadow-xs select-none">
      <div className="space-y-1">
        <div className="text-xs font-medium text-foreground">Project</div>
        <div className="text-[11px] leading-snug text-muted-foreground">
          Deploy your interface in one step.
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-border/70 pt-2.5">
        <span className="font-mono text-[10px] text-muted-foreground">
          v2.4
        </span>
        <span className="inline-flex h-6 items-center rounded-md bg-foreground px-2.5 text-[10px] font-medium text-background">
          Open
        </span>
      </div>
    </div>
  )
}

export default CardSchematic
