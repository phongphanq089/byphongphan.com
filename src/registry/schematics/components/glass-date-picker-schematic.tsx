import { Calendar } from "lucide-react"

export function GlassDatePickerSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      {/* Ambient backdrop gradient for glass refraction */}
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/20 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-violet-400/20 blur-xl" />

      {/* Liquid Glass Date Trigger */}
      <div className="relative z-10 flex h-6 w-36 items-center gap-1.5 self-center rounded-full border border-white/25 bg-white/10 px-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-md">
        <Calendar className="size-2.5 text-white/70" />
        <div className="h-1.5 w-16 rounded-full bg-white/80" />
      </div>

      {/* Frosted Calendar Grid */}
      <div className="relative z-10 grid grid-cols-7 gap-1 rounded-2xl border border-white/20 bg-white/10 p-2 shadow-lg backdrop-blur-xl">
        {Array.from({ length: 14 }, (_, i) => (
          <div
            key={i}
            className={`h-2 rounded-sm ${
              i === 9 ? "bg-primary" : "bg-white/20"
            }`}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-1 font-mono text-[8px] text-muted-foreground/60">
        <span>DayPicker + Glass</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
