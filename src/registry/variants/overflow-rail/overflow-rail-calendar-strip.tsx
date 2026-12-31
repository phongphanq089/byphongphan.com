import { Calendar, Clock } from "lucide-react"
import { motion } from "motion/react"
import * as React from "react"

import {
  OverflowRail,
  OverflowRailContent,
  OverflowRailItem,
  OverflowRailNext,
  OverflowRailPrevious,
  OverflowRailViewport,
} from "@/registry/animated/overflow-rail"
import { cn } from "@/shared/lib/utils"

const CALENDAR_DAYS = [
  {
    id: "2026-12-01",
    dow: "Tue",
    day: "01",
    month: "Dec",
    hasEvent: true,
    slots: ["09:00", "10:30", "14:00", "16:30"],
  },
  {
    id: "2026-12-02",
    dow: "Wed",
    day: "02",
    month: "Dec",
    hasEvent: true,
    slots: ["08:30", "11:00", "15:00"],
  },
  {
    id: "2026-12-03",
    dow: "Thu",
    day: "03",
    month: "Dec",
    hasEvent: false,
    slots: ["10:00", "13:30", "17:00"],
  },
  {
    id: "2026-12-04",
    dow: "Fri",
    day: "04",
    month: "Dec",
    hasEvent: true,
    slots: ["09:30", "14:30"],
  },
  {
    id: "2026-12-05",
    dow: "Sat",
    day: "05",
    month: "Dec",
    hasEvent: false,
    slots: ["10:00", "11:30"],
  },
  {
    id: "2026-12-06",
    dow: "Sun",
    day: "06",
    month: "Dec",
    hasEvent: false,
    slots: ["15:00"],
  },
  {
    id: "2026-12-07",
    dow: "Mon",
    day: "07",
    month: "Dec",
    hasEvent: true,
    slots: ["09:00", "10:00", "13:30", "16:00"],
  },
  {
    id: "2026-12-08",
    dow: "Tue",
    day: "08",
    month: "Dec",
    hasEvent: true,
    slots: ["08:30", "14:00", "15:30"],
  },
  {
    id: "2026-12-09",
    dow: "Wed",
    day: "09",
    month: "Dec",
    hasEvent: false,
    slots: ["10:30", "16:00"],
  },
  {
    id: "2026-12-10",
    dow: "Thu",
    day: "10",
    month: "Dec",
    hasEvent: true,
    slots: ["09:00", "11:30", "14:00", "17:30"],
  },
  {
    id: "2026-12-11",
    dow: "Fri",
    day: "11",
    month: "Dec",
    hasEvent: false,
    slots: ["13:00", "15:00"],
  },
  {
    id: "2026-12-12",
    dow: "Sat",
    day: "12",
    month: "Dec",
    hasEvent: true,
    slots: ["09:30", "11:00"],
  },
  {
    id: "2026-12-13",
    dow: "Sun",
    day: "13",
    month: "Dec",
    hasEvent: false,
    slots: ["14:00"],
  },
  {
    id: "2026-12-14",
    dow: "Mon",
    day: "14",
    month: "Dec",
    hasEvent: true,
    slots: ["08:30", "10:00", "14:30", "16:00"],
  },
  {
    id: "2026-12-15",
    dow: "Tue",
    day: "15",
    month: "Dec",
    hasEvent: true,
    slots: ["09:00", "13:30", "15:30"],
  },
  {
    id: "2026-12-16",
    dow: "Wed",
    day: "16",
    month: "Dec",
    hasEvent: false,
    slots: ["11:00", "16:30"],
  },
  {
    id: "2026-12-17",
    dow: "Thu",
    day: "17",
    month: "Dec",
    hasEvent: true,
    slots: ["09:30", "14:00", "15:00"],
  },
  {
    id: "2026-12-18",
    dow: "Fri",
    day: "18",
    month: "Dec",
    hasEvent: false,
    slots: ["10:00", "14:30"],
  },
  {
    id: "2026-12-19",
    dow: "Sat",
    day: "19",
    month: "Dec",
    hasEvent: true,
    slots: ["09:00", "10:30"],
  },
  {
    id: "2026-12-20",
    dow: "Sun",
    day: "20",
    month: "Dec",
    hasEvent: false,
    slots: ["16:00"],
  },
  {
    id: "2026-12-21",
    dow: "Mon",
    day: "21",
    month: "Dec",
    hasEvent: true,
    slots: ["08:30", "10:00", "14:00", "16:30"],
  },
]

export function OverflowRailCalendarStrip() {
  const [selectedDayId, setSelectedDayId] = React.useState("2026-12-07")
  const [selectedSlot, setSelectedSlot] = React.useState("10:00")

  const selectedDay = React.useMemo(
    () => CALENDAR_DAYS.find((d) => d.id === selectedDayId) ?? CALENDAR_DAYS[0],
    [selectedDayId]
  )

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Calendar className="size-3.5 text-muted-foreground" />
          <span>
            {selectedDay.dow}, {selectedDay.month} {selectedDay.day}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
          <Clock className="size-3" />
          {selectedDay.slots.length} open slots
        </span>
      </div>

      <OverflowRail drag wheelScroll snap="start" step={0.75}>
        <OverflowRailContent className="gap-1">
          <OverflowRailPrevious
            placement="inline"
            variant="ghost"
            size="sm"
            hideWhenDisabled={false}
          />
          <OverflowRailViewport
            fade="both"
            fadeSize={28}
            trackClassName="gap-1.5 px-0.5 py-1"
          >
            {CALENDAR_DAYS.map((d, idx) => {
              const isSelected = d.id === selectedDayId
              const showWeekDivider = idx > 0 && d.dow === "Mon"
              return (
                <React.Fragment key={d.id}>
                  {showWeekDivider && (
                    <div
                      aria-hidden="true"
                      className="mx-1 flex h-10 items-center justify-center"
                    >
                      <span className="h-5 w-px bg-border" />
                    </div>
                  )}
                  <OverflowRailItem>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        setSelectedDayId(d.id)
                        setSelectedSlot(d.slots[0])
                      }}
                      className={cn(
                        "relative flex h-[60px] w-[50px] cursor-pointer flex-col items-center justify-center rounded-lg border transition-colors outline-none",
                        "focus-visible:ring-2 focus-visible:ring-ring/50",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-accent"
                      )}
                    >
                      <span
                        className={cn(
                          "text-[10px] font-medium uppercase",
                          isSelected
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground"
                        )}
                      >
                        {d.dow}
                      </span>
                      <span className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                        {d.day}
                      </span>
                      <span
                        className={cn(
                          "mt-1 size-1 rounded-full",
                          d.hasEvent
                            ? isSelected
                              ? "bg-primary-foreground"
                              : "bg-foreground/60"
                            : "bg-transparent"
                        )}
                      />
                    </motion.button>
                  </OverflowRailItem>
                </React.Fragment>
              )
            })}
          </OverflowRailViewport>
          <OverflowRailNext
            placement="inline"
            variant="ghost"
            size="sm"
            hideWhenDisabled={false}
          />
        </OverflowRailContent>
      </OverflowRail>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
        <span className="mr-1 text-[11px] text-muted-foreground">Time:</span>
        {selectedDay.slots.map((slot) => {
          const active = selectedSlot === slot
          return (
            <button
              key={slot}
              type="button"
              onClick={() => setSelectedSlot(slot)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              {slot}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default OverflowRailCalendarStrip
