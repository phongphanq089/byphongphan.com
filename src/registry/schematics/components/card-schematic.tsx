export function CardSchematic() {
  return (
    <div className="flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/75 bg-card/90 p-3 shadow-inner backdrop-blur-xs select-none">
      <div className="flex flex-col gap-1">
        <div className="h-2 w-20 rounded bg-foreground/85" />
        <div className="h-1.5 w-32 rounded bg-foreground/45" />
      </div>

      <div className="flex flex-col gap-1.5 rounded-lg border border-border/60 bg-muted/30 p-2">
        <div className="flex items-center justify-between">
          <div className="h-1.5 w-16 rounded bg-foreground/45" />
          <div className="h-1.5 w-8 rounded bg-foreground/30" />
        </div>
        <div className="flex items-center justify-between">
          <div className="h-1.5 w-12 rounded bg-foreground/45" />
          <div className="h-2 w-6 rounded bg-primary/40" />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-1.5 border-t border-border/60 pt-1">
        <div className="h-4 w-10 rounded border border-border/60 bg-muted/40" />
        <div className="h-4 w-12 rounded bg-foreground shadow-xs" />
      </div>
    </div>
  )
}
