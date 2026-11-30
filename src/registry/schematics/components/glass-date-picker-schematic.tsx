import { Calendar } from "lucide-react"

export function GlassDatePickerSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-foreground/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/25 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-violet-400/25 blur-xl" />

      {/* Liquid Glass Date Trigger */}
      <div className="relative z-10 flex h-6 w-36 items-center gap-1.5 self-center rounded-full border border-foreground/15 bg-background/80 px-2.5 shadow-xs backdrop-blur-md dark:border-white/25 dark:bg-white/10">
        <Calendar className="size-2.5 text-foreground/65" />
        <div className="h-1.5 w-16 rounded-full bg-foreground/75" />
      </div>

      {/* Frosted Calendar Grid */}
      <div className="relative z-10 grid grid-cols-7 gap-1 rounded-2xl border border-foreground/15 bg-background/80 p-2 shadow-md backdrop-blur-xl dark:border-white/20 dark:bg-white/10">
        {Array.from({ length: 14 }, (_, i) => (
          <div
            key={i}
            className={`h-2 rounded-sm ${
              i === 9 ? "bg-primary" : "bg-foreground/15"
            }`}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-foreground/10 pt-1 font-mono text-[8px] text-muted-foreground">
        <span>DayPicker + Glass</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
