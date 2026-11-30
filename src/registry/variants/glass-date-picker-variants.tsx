import { useState } from "react"

import type { ComponentVariant } from "@/features/component-ui/types"
import {
  GlassDatePicker,
  GlassDateRangePicker,
  type DateRange,
} from "@/registry/animated/glass-date-picker"
import type { GlassPopoverOpening } from "@/registry/animated/glass-popover"

function addDays(base: Date, days: number) {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return next
}

function GlassDatePickerPreset({ opening }: { opening: GlassPopoverOpening }) {
  const [date, setDate] = useState<Date | undefined>(() => new Date())

  return (
    <div className="flex min-h-[380px] w-full items-center justify-center p-6">
      <GlassDatePicker value={date} onValueChange={setDate} opening={opening} />
    </div>
  )
}

export function GlassDatePickerStretch() {
  return <GlassDatePickerPreset opening="stretch" />
}

export function GlassDatePickerMorph() {
  return <GlassDatePickerPreset opening="morph" />
}

export function GlassDatePickerGrow() {
  return <GlassDatePickerPreset opening="grow" />
}

export function GlassDatePickerDropdown() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())

  return (
    <div className="flex min-h-[380px] w-full items-center justify-center p-6">
      <GlassDatePicker
        value={date}
        onValueChange={setDate}
        opening="stretch"
        calendarProps={{
          captionLayout: "dropdown",
          startMonth: new Date(2020, 0),
          endMonth: new Date(2030, 11),
        }}
      />
    </div>
  )
}

export function GlassDatePickerPresets() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())
  const now = new Date()

  return (
    <div className="flex min-h-[380px] w-full items-center justify-center p-6">
      <GlassDatePicker
        value={date}
        onValueChange={setDate}
        opening="stretch"
        presets={[
          { label: "Today", date: now },
          { label: "Tomorrow", date: addDays(now, 1) },
          { label: "In 3 days", date: addDays(now, 3) },
          { label: "In a week", date: addDays(now, 7) },
          { label: "In a month", date: addDays(now, 30) },
        ]}
      />
    </div>
  )
}

export function GlassDatePickerRange() {
  const [range, setRange] = useState<DateRange | undefined>(() => {
    const today = new Date()
    return { from: today, to: addDays(today, 5) }
  })

  return (
    <div className="flex min-h-[380px] w-full items-center justify-center p-6">
      <GlassDateRangePicker
        value={range}
        onValueChange={setRange}
        opening="stretch"
      />
    </div>
  )
}

export const GLASS_DATE_PICKER_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-date-picker-stretch",
    title: "Stretch (Spring Neck)",
    description:
      "The calendar popover swells out of the date trigger on a stretching liquid-glass neck.",
    component: GlassDatePickerStretch,
  },
  {
    id: "glass-date-picker-dropdown",
    title: "With Dropdown Navigation",
    description:
      "Month and year dropdown selectors for fast navigation across years.",
    component: GlassDatePickerDropdown,
  },
  {
    id: "glass-date-picker-presets",
    title: "With Presets",
    description:
      "Quick relative date shortcuts alongside the liquid-glass calendar.",
    component: GlassDatePickerPresets,
  },
  {
    id: "glass-date-picker-range",
    title: "Date Range Picker",
    description:
      "Dual-month range selection with Last 7 days quick action and Apply/Clear controls.",
    component: GlassDatePickerRange,
  },
  {
    id: "glass-date-picker-morph",
    title: "Morph (Edge)",
    description:
      "The pill trigger morphs into the calendar card and returns letter by letter on close.",
    component: GlassDatePickerMorph,
  },
  {
    id: "glass-date-picker-grow",
    title: "Grow (Anchor Expansion)",
    description:
      "The trigger's glass expands directly into the calendar surface and shrinks back along the same path.",
    component: GlassDatePickerGrow,
  },
]
