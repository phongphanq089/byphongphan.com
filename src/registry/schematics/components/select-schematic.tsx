import { Check, ChevronDown } from "lucide-react"

export function SelectSchematic() {
  return (
    <div className="flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-border/75 bg-card/90 p-2.5 select-none">
      {/* Trigger Bar */}
      <div className="flex h-6 w-full items-center justify-between rounded-md border border-border/70 bg-muted/40 px-2 shadow-xs">
        <div className="h-1.5 w-16 rounded-full bg-foreground/80" />
        <ChevronDown className="size-2.5 text-foreground/50" />
      </div>

      {/* Dropdown Menu Items */}
      <div className="flex flex-col gap-1 rounded-md border border-border/70 bg-background/80 p-1 shadow-md backdrop-blur-md">
        {/* Selected Item */}
        <div className="flex items-center justify-between rounded bg-muted/80 px-2 py-1">
          <div className="h-1.5 w-14 rounded-full bg-foreground/85" />
          <Check className="size-2.5 text-primary" />
        </div>

        {/* Item 2 */}
        <div className="flex items-center justify-between rounded px-2 py-0.5">
          <div className="h-1.5 w-12 rounded-full bg-foreground/40" />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-border/60 pt-1 font-mono text-[8px] text-muted-foreground/60">
        <span>Controlled</span>
        <span className="font-medium text-primary">Selected</span>
      </div>
    </div>
  )
}
