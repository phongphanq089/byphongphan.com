export function Login01Schematic() {
  return (
    <div className="flex h-28 w-full max-w-[230px] overflow-hidden rounded-lg border border-border bg-card shadow-xs select-none">
      <div className="flex w-1/2 flex-col justify-between border-r border-border p-2.5">
        <div className="text-[10px] font-semibold text-foreground">Sign in</div>
        <div className="space-y-1">
          <div className="h-4 rounded-sm border border-border bg-background" />
          <div className="h-4 rounded-sm border border-border bg-background" />
        </div>
        <div className="flex h-4 items-center justify-center rounded-sm bg-foreground text-[8.5px] font-medium text-background">
          Continue
        </div>
      </div>
      <div className="flex w-1/2 flex-col justify-end bg-muted/50 p-2.5">
        <div className="space-y-1">
          <div className="h-1.5 w-16 rounded-sm bg-foreground/60" />
          <div className="h-1 w-10 rounded-sm bg-muted-foreground/40" />
        </div>
      </div>
    </div>
  )
}
