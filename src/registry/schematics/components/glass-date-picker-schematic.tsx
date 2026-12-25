import { Calendar } from "lucide-react"

export function GlassDatePickerSchematic() {
  return (
    <div className="flex w-full max-w-[205px] flex-col gap-1.5 select-none">
      <div className="flex h-8 items-center justify-between rounded-md border border-foreground/15 bg-background/70 px-2.5 text-[11px] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        <div className="flex items-center gap-2">
          <Calendar className="size-3 text-muted-foreground" />
          <span>Dec 25, 2026</span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 rounded-lg border border-foreground/15 bg-background/75 p-2 text-center font-mono text-[9px] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
        {["21", "22", "23", "24", "25", "26", "27"].map((day) => (
          <span
            key={day}
            className={
              day === "25"
                ? "rounded-sm bg-foreground py-0.5 font-semibold text-background"
                : "py-0.5 text-muted-foreground"
            }
          >
            {day}
          </span>
        ))}
      </div>
    </div>
  )
}

export default GlassDatePickerSchematic
