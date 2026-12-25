import { Check } from "lucide-react"

export function MacOSToastSchematic() {
  return (
    <div className="flex w-full max-w-[215px] items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 shadow-sm select-none">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        <Check className="size-3" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium text-foreground">
          Changes saved
        </div>
        <div className="truncate text-[10px] text-muted-foreground">
          Updated registry manifest
        </div>
      </div>
    </div>
  )
}

export default MacOSToastSchematic
