import type { DateRange } from "@daypicker/react"
import { Calendar as CalendarIcon, CalendarClock, Clock } from "lucide-react"
import { useMemo, useState } from "react"

import { cn } from "@/shared/lib/utils"
import { Button } from "@/shared/ui/core/button"
import { Calendar } from "@/shared/ui/core/calendar"
import { Popover, PopoverPopup, PopoverTrigger } from "@/shared/ui/core/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/core/select"

function parseIsoDate(iso?: string): Date | undefined {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return undefined
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number)
  if (!y || !m || !d) return undefined
  return new Date(y, m - 1, d)
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

function formatFullDateTime(isoDateTime: string): string {
  if (!isoDateTime) return ""
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(isoDateTime)
  if (!match) return isoDateTime
  const date = parseIsoDate(match[1])
  if (!date) return isoDateTime
  const formattedDate = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
  return `${formattedDate} · ${match[2]}:${match[3]}`
}

export interface AdminDateRangePickerProps {
  from: string
  to: string
  active?: boolean
  onApply: (range: { from: string; to: string }) => void
  className?: string
}

export function AdminDateRangePicker({
  from,
  to,
  active = false,
  onApply,
  className,
}: AdminDateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const [draftRange, setDraftRange] = useState<DateRange | undefined>(() => ({
    from: parseIsoDate(from),
    to: parseIsoDate(to),
  }))

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraftRange({
        from: parseIsoDate(from),
        to: parseIsoDate(to),
      })
    }
    setOpen(nextOpen)
  }

  const applyPresetDays = (days: number) => {
    const end = new Date()
    const start = new Date(end.getTime() - (days - 1) * 86_400_000)
    setDraftRange({ from: start, to: end })
  }

  const applyThisMonth = () => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    setDraftRange({ from: start, to: now })
  }

  const canApply = Boolean(draftRange?.from && draftRange?.to)

  const summaryText = useMemo(() => {
    if (draftRange?.from && draftRange?.to) {
      return `${formatShortDate(draftRange.from)} – ${formatShortDate(draftRange.to)}`
    }
    if (draftRange?.from) {
      return `${formatShortDate(draftRange.from)} – Select end`
    }
    return "Select date range"
  }, [draftRange])

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant={active ? "secondary" : "ghost"}
            className={cn("h-7 gap-1.5 px-2.5 text-xs", className)}
          />
        }
      >
        <CalendarIcon className="size-3" />
        <span>{active ? `${from.slice(5)} → ${to.slice(5)}` : "Custom"}</span>
      </PopoverTrigger>

      <PopoverPopup align="end" className="w-auto p-0">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1 border-b border-border/60 pb-2.5">
            {[
              { label: "Last 7d", onClick: () => applyPresetDays(7) },
              { label: "Last 14d", onClick: () => applyPresetDays(14) },
              { label: "Last 30d", onClick: () => applyPresetDays(30) },
              { label: "This month", onClick: applyThisMonth },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={preset.onClick}
                className="rounded-md border border-border/60 bg-muted/30 px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <Calendar
            mode="range"
            selected={draftRange}
            onSelect={setDraftRange}
            defaultMonth={draftRange?.to ?? draftRange?.from ?? new Date()}
          />

          <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
            <span className="font-mono text-[11px] text-muted-foreground">
              {summaryText}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-8 px-2.5 text-xs"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!canApply}
                className="h-8 px-3 text-xs"
                onClick={() => {
                  if (draftRange?.from && draftRange?.to) {
                    onApply({
                      from: toIsoDate(draftRange.from),
                      to: toIsoDate(draftRange.to),
                    })
                    setOpen(false)
                  }
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  )
}

export interface AdminDateTimePickerProps {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"))
const MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0")
)

export function AdminDateTimePicker({
  id,
  value,
  onChange,
  placeholder = "Select publish date & time",
  className,
}: AdminDateTimePickerProps) {
  const [open, setOpen] = useState(false)

  const parsed = useMemo(() => {
    const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(value)
    if (!match) {
      return {
        date: undefined as Date | undefined,
        hour: "09",
        minute: "00",
      }
    }
    return {
      date: parseIsoDate(match[1]),
      hour: match[2],
      minute: match[3],
    }
  }, [value])

  const minuteOptions = useMemo(() => {
    if (MINUTES.includes(parsed.minute)) return MINUTES
    return [...MINUTES, parsed.minute].sort()
  }, [parsed.minute])

  const updateDateTime = (
    nextDate?: Date,
    nextHour?: string,
    nextMinute?: string
  ) => {
    const targetDate = nextDate ?? parsed.date ?? new Date()
    const hh = nextHour ?? parsed.hour
    const mm = nextMinute ?? parsed.minute
    onChange(`${toIsoDate(targetDate)}T${hh}:${mm}`)
  }

  const handleSetNow = () => {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, "0")
    const mm = String(now.getMinutes()).padStart(2, "0")
    onChange(`${toIsoDate(now)}T${hh}:${mm}`)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            className={cn(
              "h-9 w-full justify-between rounded-lg px-3 font-mono text-xs font-normal",
              !value && "text-muted-foreground",
              className
            )}
          />
        }
      >
        <span className="truncate">
          {value ? formatFullDateTime(value) : placeholder}
        </span>
        <CalendarClock className="size-3.5 shrink-0 text-muted-foreground" />
      </PopoverTrigger>

      <PopoverPopup align="start" className="w-auto p-0">
        <div className="space-y-3">
          <Calendar
            mode="single"
            selected={parsed.date}
            defaultMonth={parsed.date ?? new Date()}
            onSelect={(day) => {
              if (day) updateDateTime(day)
            }}
          />

          <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-muted-foreground" />
              <Select
                value={parsed.hour}
                onValueChange={(val) => {
                  if (val) updateDateTime(undefined, val, undefined)
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-16 min-w-0 font-mono text-xs"
                >
                  <SelectValue>{parsed.hour}</SelectValue>
                </SelectTrigger>
                <SelectContent align="start" className="max-h-56">
                  {HOURS.map((h) => (
                    <SelectItem key={h} value={h} className="font-mono text-xs">
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="font-mono text-xs text-muted-foreground">:</span>
              <Select
                value={parsed.minute}
                onValueChange={(val) => {
                  if (val) updateDateTime(undefined, undefined, val)
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-16 min-w-0 font-mono text-xs"
                >
                  <SelectValue>{parsed.minute}</SelectValue>
                </SelectTrigger>
                <SelectContent align="start" className="max-h-56">
                  {minuteOptions.map((m) => (
                    <SelectItem key={m} value={m} className="font-mono text-xs">
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={handleSetNow}
              >
                Now
              </Button>
              {value && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs text-muted-foreground"
                  onClick={() => {
                    onChange("")
                    setOpen(false)
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  )
}
