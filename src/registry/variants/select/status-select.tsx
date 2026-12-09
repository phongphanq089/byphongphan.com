import { useState } from "react"

import { Field } from "@/registry/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"

const STATUS_ITEMS = [
  {
    value: "operational",
    label: "Operational",
    dotClass: "bg-emerald-500",
  },
  {
    value: "degraded",
    label: "Degraded Performance",
    dotClass: "bg-amber-500",
  },
  {
    value: "maintenance",
    label: "Scheduled Maintenance",
    dotClass: "bg-sky-500",
  },
  {
    value: "outage",
    label: "Major Outage",
    dotClass: "bg-red-500",
  },
] as const

export function StatusSelect() {
  const [status, setStatus] = useState<string>("operational")
  const active =
    STATUS_ITEMS.find((item) => item.value === status) ?? STATUS_ITEMS[0]

  return (
    <Field className="w-xs">
      <Select
        value={status}
        onValueChange={(val) => {
          if (val) setStatus(val)
        }}
      >
        <SelectTrigger className="w-full" aria-label="Service status">
          <SelectValue>
            <span className="flex items-center gap-2 truncate">
              <span
                className={`size-2 shrink-0 rounded-full ${active.dotClass}`}
              />
              <span className="truncate">{active.label}</span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {STATUS_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              <span
                className={`size-2 shrink-0 rounded-full ${item.dotClass}`}
              />
              <span className="truncate">{item.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

export default StatusSelect
