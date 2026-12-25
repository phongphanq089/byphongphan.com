export function RulerWheelSchematic() {
  return (
    <div className="flex h-28 w-full max-w-[200px] items-center justify-center gap-3 rounded-lg border border-border bg-card px-4 py-3 select-none">
      <div className="flex flex-col items-start gap-1.5">
        <span className="h-px w-2 translate-x-1 -rotate-12 bg-muted-foreground/40" />
        <span className="h-px w-2.5 translate-x-0.5 -rotate-6 bg-muted-foreground/60" />
        <div className="flex items-center gap-1">
          <span className="size-1 rounded-[1px] bg-foreground" />
          <span className="h-px w-3 bg-foreground" />
        </div>
        <span className="h-px w-2.5 translate-x-0.5 rotate-6 bg-muted-foreground/60" />
        <span className="h-px w-2 translate-x-1 rotate-12 bg-muted-foreground/40" />
      </div>

      <div className="flex flex-col gap-2">
        <span className="h-1.5 w-16 translate-x-1 -rotate-6 rounded-sm bg-muted-foreground/30" />
        <span className="h-1.5 w-20 -rotate-3 rounded-sm bg-muted-foreground/50" />
        <div className="flex translate-x-3 items-center gap-2">
          <span className="h-2 w-20 rounded-sm bg-foreground" />
          <span className="h-2 w-6 rounded-sm bg-foreground/60" />
        </div>
        <span className="h-1.5 w-20 rotate-3 rounded-sm bg-muted-foreground/50" />
        <span className="h-1.5 w-16 translate-x-1 rotate-6 rounded-sm bg-muted-foreground/30" />
      </div>
    </div>
  )
}

export default RulerWheelSchematic
