import { Check, ChevronsUpDown } from "lucide-react"

export function ComboboxSchematic() {
  return (
    <div className="flex w-full max-w-[200px] flex-col gap-1.5 select-none">
      <div className="flex h-8 items-center justify-between gap-2 rounded-md border border-border bg-background px-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-5 items-center rounded-sm bg-muted px-1.5 text-[10px] font-medium text-foreground">
            React ×
          </span>
          <span className="text-[11px] text-muted-foreground">Search...</span>
        </div>
        <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground" />
      </div>

      <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-card p-1 shadow-xs">
        <div className="flex items-center justify-between rounded-sm bg-muted px-2 py-1 text-[11px] font-medium text-foreground">
          <span>React</span>
          <Check className="size-3 text-foreground" />
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          TanStack Start
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          TypeScript
        </div>
      </div>
    </div>
  )
}

export default ComboboxSchematic
