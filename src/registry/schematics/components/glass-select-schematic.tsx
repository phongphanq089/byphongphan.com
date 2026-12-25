import { Check, ChevronsUpDown } from "lucide-react"

export function GlassSelectSchematic() {
  return (
    <div className="flex w-full max-w-[200px] flex-col gap-1.5 select-none">
      <div className="flex h-8 items-center justify-between rounded-md border border-foreground/15 bg-background/70 px-2.5 text-[11px] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        <span>System</span>
        <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-0.5 rounded-lg border border-foreground/15 bg-background/75 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        <div className="flex items-center justify-between rounded-sm bg-foreground/10 px-2 py-1 text-[11px] font-medium text-foreground">
          <span>System</span>
          <Check className="size-3 text-foreground" />
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Dark
        </div>
      </div>
    </div>
  )
}

export default GlassSelectSchematic
