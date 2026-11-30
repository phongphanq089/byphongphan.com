import { useState } from "react"

import { GlassDatePicker } from "@/registry/animated/glass-date-picker"

export function GlassDatePickerDemo() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())

  return (
    <div className="flex min-h-[380px] w-full flex-col items-center justify-center gap-3 p-6">
      <GlassDatePicker value={date} onValueChange={setDate} opening="stretch" />
    </div>
  )
}
