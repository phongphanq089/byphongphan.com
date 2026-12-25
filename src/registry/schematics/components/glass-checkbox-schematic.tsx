import { Check } from "lucide-react"

export function GlassCheckboxSchematic() {
  return (
    <div className="relative flex w-full max-w-[195px] flex-col gap-2 select-none">
      <div className="flex items-center gap-2.5 rounded-md border border-foreground/15 bg-background/70 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        <span className="flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-foreground text-background">
          <Check className="size-2.5" strokeWidth={3} />
        </span>
        <span className="text-xs font-medium text-foreground">
          Accept terms
        </span>
      </div>
      <div className="flex items-center gap-2.5 rounded-md border border-border/70 bg-background/40 px-3 py-2 backdrop-blur-md dark:bg-white/[0.03]">
        <span className="size-4 shrink-0 rounded-[4px] border border-foreground/25" />
        <span className="text-xs text-muted-foreground">Email updates</span>
      </div>
    </div>
  )
}

export default GlassCheckboxSchematic
