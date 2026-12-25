import { Check, ChevronsUpDown } from "lucide-react"

export function SelectSchematic() {
  return (
    <div className="flex w-full max-w-[200px] flex-col gap-1.5 select-none">
      <div className="flex h-8 items-center justify-between rounded-md border border-border bg-background px-2.5 text-[11px] text-foreground">
        <span>TanStack Start</span>
        <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground" />
      </div>

      <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-card p-1 shadow-xs">
        <div className="flex items-center justify-between rounded-sm bg-muted px-2 py-1 text-[11px] font-medium text-foreground">
          <span>TanStack Start</span>
          <Check className="size-3 text-foreground" />
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Next.js
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Astro
        </div>
      </div>
    </div>
  )
}

export default SelectSchematic
