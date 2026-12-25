import { X } from "lucide-react"

export function DialogSchematic() {
  return (
    <div className="flex w-full max-w-[205px] flex-col gap-2.5 rounded-lg border border-border bg-card p-3.5 shadow-sm select-none">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">
          Delete token
        </span>
        <X className="size-3.5 text-muted-foreground" />
      </div>
      <p className="text-[11px] leading-snug text-muted-foreground">
        This action cannot be undone.
      </p>
      <div className="flex items-center justify-end gap-1.5 pt-0.5">
        <span className="inline-flex h-6 items-center rounded-md border border-border bg-background px-2 text-[10px] font-medium text-foreground">
          Cancel
        </span>
        <span className="inline-flex h-6 items-center rounded-md bg-foreground px-2.5 text-[10px] font-medium text-background">
          Confirm
        </span>
      </div>
    </div>
  )
}

export default DialogSchematic
