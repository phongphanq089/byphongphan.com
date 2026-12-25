import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/shared/lib/utils"

export interface CategoryInteractiveSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryInteractiveSchematic({
  active,
  className,
}: CategoryInteractiveSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[205px] flex-col gap-1.5 select-none",
        active && "opacity-100",
        className
      )}
    >
      <div className="flex h-8 items-center justify-between rounded-md border border-border bg-background px-2.5 text-[11px] text-foreground">
        <span>Select option</span>
        <ChevronsUpDown className="size-3 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-card p-1 shadow-xs">
        <div className="flex items-center justify-between rounded-sm bg-muted px-2 py-1 text-[11px] font-medium text-foreground">
          <span>Combobox</span>
          <Check className="size-3 text-foreground" />
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Dialog
        </div>
      </div>
    </div>
  )
}
