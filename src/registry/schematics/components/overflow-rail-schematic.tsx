import { ChevronLeft, ChevronRight } from "lucide-react"

export function OverflowRailSchematic() {
  return (
    <div className="flex h-28 w-full max-w-[200px] flex-col justify-center gap-3 rounded-lg border border-border bg-card px-3 py-3 select-none">
      {/* Horizontal rail with inline chevrons and fading blocks */}
      <div className="flex items-center gap-1.5">
        <ChevronLeft className="size-3 shrink-0 text-muted-foreground/40" />
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden [mask-image:linear-gradient(to_right,#000_72%,transparent_100%)]">
          <span className="h-6 w-11 shrink-0 rounded-md bg-foreground" />
          <span className="h-6 w-12 shrink-0 rounded-md border border-border bg-muted/60" />
          <span className="h-6 w-10 shrink-0 rounded-md border border-border bg-muted/40" />
          <span className="h-6 w-8 shrink-0 rounded-md border border-border/60 bg-muted/20" />
        </div>
        <ChevronRight className="size-3 shrink-0 text-foreground/80" />
      </div>

      {/* Hairline progress indicator */}
      <div className="mx-auto h-1 w-24 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-10 rounded-full bg-foreground" />
      </div>
    </div>
  )
}

export default OverflowRailSchematic
