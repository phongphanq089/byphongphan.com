import { useState } from "react"

import {
  GlassDatePicker,
  GlassDateRangePicker,
  type DateRange,
} from "@/registry/animated/glass-date-picker"

function addDays(base: Date, days: number) {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return next
}

export function GlassDatePickerDemo() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())
  const [dropdownDate, setDropdownDate] = useState<Date | undefined>(
    () => new Date()
  )
  const [presetsDate, setPresetsDate] = useState<Date | undefined>(
    () => new Date()
  )
  const [range, setRange] = useState<DateRange | undefined>(() => {
    const today = new Date()
    return { from: today, to: addDays(today, 5) }
  })

  const now = new Date()

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-6 p-6 sm:grid-cols-2">
      <div className="flex flex-col items-start gap-2">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
          Default
        </span>
        <GlassDatePicker value={date} onValueChange={setDate} />
      </div>

      <div className="flex flex-col items-start gap-2">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
          Dropdown Navigation
        </span>
        <GlassDatePicker
          value={dropdownDate}
          onValueChange={setDropdownDate}
          calendarProps={{
            captionLayout: "dropdown",
            startMonth: new Date(2020, 0),
            endMonth: new Date(2030, 11),
          }}
        />
      </div>

      <div className="flex flex-col items-start gap-2">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
          With Presets
        </span>
        <GlassDatePicker
          value={presetsDate}
          onValueChange={setPresetsDate}
          presets={[
            { label: "Today", date: now },
            { label: "Tomorrow", date: addDays(now, 1) },
            { label: "In 3 days", date: addDays(now, 3) },
            { label: "In a week", date: addDays(now, 7) },
            { label: "In a month", date: addDays(now, 30) },
          ]}
        />
      </div>

      <div className="flex flex-col items-start gap-2">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
          Date Range
        </span>
        <GlassDateRangePicker value={range} onValueChange={setRange} />
      </div>
    </div>
  )
}
