import { X } from "lucide-react"

export function SheetSchematic() {
  return (
    <div className="relative flex h-28 w-full max-w-[205px] justify-end overflow-hidden rounded-lg border border-border bg-muted/40 select-none">
      <div className="flex h-full w-3/5 flex-col justify-between border-l border-border bg-card p-3 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-foreground">
            Details
          </span>
          <X className="size-3 text-muted-foreground" />
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-sm bg-muted" />
          <div className="h-1.5 w-4/5 rounded-sm bg-muted" />
        </div>
        <span className="inline-flex h-6 w-full items-center justify-center rounded-md bg-foreground text-[10px] font-medium text-background">
          Save
        </span>
      </div>
    </div>
  )
}

export default SheetSchematic
