import { Check, ChevronsUpDown, Search } from "lucide-react"

export function GlassComboboxSchematic() {
  return (
    <div className="relative flex w-full max-w-[205px] flex-col gap-1.5 select-none">
      {/* Subtle monochrome bar behind glass to show refraction */}
      <div
        aria-hidden="true"
        className="absolute inset-x-3 top-6 h-12 rounded-md bg-foreground/[0.06] dark:bg-white/[0.06]"
      />

      <div className="relative z-10 flex h-8 items-center justify-between gap-2 rounded-md border border-foreground/15 bg-background/70 px-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        <Search className="size-3 shrink-0 text-muted-foreground" />
        <span className="flex-1 text-[11px] text-muted-foreground">
          Search framework...
        </span>
        <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground" />
      </div>

      <div className="relative z-10 flex flex-col gap-0.5 rounded-lg border border-foreground/15 bg-background/75 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        <div className="flex items-center justify-between rounded-sm bg-foreground/10 px-2 py-1 text-[11px] font-medium text-foreground">
          <span>Base UI</span>
          <Check className="size-3 text-foreground" />
        </div>
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Radix UI
        </div>
      </div>
    </div>
  )
}

export default GlassComboboxSchematic
