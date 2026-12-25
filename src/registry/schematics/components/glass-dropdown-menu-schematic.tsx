import { ChevronDown } from "lucide-react"

export function GlassDropdownMenuSchematic() {
  return (
    <div className="flex w-full max-w-[195px] flex-col items-start gap-1.5 select-none">
      <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-foreground/15 bg-background/70 px-2.5 text-[11px] font-medium text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        Menu
        <ChevronDown className="size-3 text-muted-foreground" />
      </span>
      <div className="flex w-full flex-col gap-0.5 rounded-lg border border-foreground/15 bg-background/75 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        <div className="rounded-sm bg-foreground/10 px-2 py-1 text-[11px] font-medium text-foreground">
          New file
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Duplicate
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Archive
        </div>
      </div>
    </div>
  )
}

export default GlassDropdownMenuSchematic
