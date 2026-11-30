"use client"

import type { DateRange, DropdownOption, DropdownProps } from "@daypicker/react"
import { CalendarIcon } from "lucide-react"
import * as React from "react"

import { GlassButton } from "@/registry/animated/button/glass-button"
import {
  GlassCombobox,
  GlassComboboxContent,
  GlassComboboxEmpty,
  GlassComboboxInput,
  GlassComboboxItem,
  GlassComboboxList,
} from "@/registry/animated/glass-combobox"
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTrigger,
  type GlassPopoverOpening,
  type GlassPopupFrom,
} from "@/registry/animated/glass-popover"
import { Calendar } from "@/registry/ui/calendar"
import { cn } from "@/shared/lib/utils"

export type { DateRange }

export type GlassDatePickerPreset = {
  label: string
  date: Date
}

function GlassCalendarDropdown({
  options = [],
  value,
  onChange,
  disabled,
  "aria-label": ariaLabel,
}: DropdownProps): React.ReactElement {
  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) ?? null

  return (
    <div className="w-[5.5rem]">
      <GlassCombobox<DropdownOption>
        items={options}
        value={selectedOption}
        disabled={disabled}
        opening="stretch"
        itemToStringLabel={(item) => item?.label ?? ""}
        onValueChange={(next) => {
          if (!next) return
          onChange?.({
            target: { value: String(next.value) },
          } as React.ChangeEvent<HTMLSelectElement>)
        }}
      >
        <GlassComboboxInput
          aria-label={ariaLabel}
          size="sm"
          showClear={false}
          className="text-xs"
        />
        <GlassComboboxContent className="min-w-28 text-xs">
          <GlassComboboxEmpty>No match</GlassComboboxEmpty>
          <GlassComboboxList>
            {(item: DropdownOption, index: number) => (
              <GlassComboboxItem
                key={item.value}
                value={item}
                disabled={item.disabled}
                index={index}
                className="h-8 text-xs"
              >
                {item.label}
              </GlassComboboxItem>
            )}
          </GlassComboboxList>
        </GlassComboboxContent>
      </GlassCombobox>
    </div>
  )
}

export type GlassDatePickerProps = {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date | undefined) => void
  placeholder?: string
  formatDate?: (date: Date) => string
  /** Opening physics preset: "stretch" (default), "morph", or "grow". */
  opening?: GlassPopoverOpening
  /** With opening="morph", direction the surface arrives from. @default "bottom" */
  from?: GlassPopupFrom
  /** With opening="morph", placement over the trigger. @default "edge" */
  over?: "center" | "edge"
  size?: "sm" | "default" | "lg"
  disabled?: boolean
  /** Optional preset buttons rendered beside the calendar. */
  presets?: GlassDatePickerPreset[]
  /** Show Today / Clear quick actions below the calendar. @default true */
  showQuickActions?: boolean
  calendarProps?: Omit<
    React.ComponentProps<typeof Calendar>,
    "mode" | "selected" | "onSelect"
  >
  className?: string
  contentClassName?: string
}

const DEFAULT_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

const COMPACT_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
})

/**
 * Liquid Glass Date Picker combining `GlassPopover`, `GlassButton`,
 * `GlassCombobox` (for dropdown navigation), and `Calendar` (`@daypicker/react`).
 */
export function GlassDatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Pick a date",
  formatDate = (date) => DEFAULT_FORMATTER.format(date),
  opening = "stretch",
  from = "bottom",
  over = "edge",
  size = "default",
  disabled = false,
  presets,
  showQuickActions = true,
  calendarProps,
  className,
  contentClassName,
}: GlassDatePickerProps): React.ReactElement {
  const [open, setOpen] = React.useState(false)
  const [internalDate, setInternalDate] = React.useState<Date | undefined>(
    defaultValue
  )

  const isControlled = value !== undefined
  const selectedDate = isControlled ? value : internalDate
  const [month, setMonth] = React.useState<Date | undefined>(selectedDate)

  const handleSelect = (nextDate: Date | undefined, closeOnSelect = true) => {
    if (!isControlled) {
      setInternalDate(nextDate)
    }
    onValueChange?.(nextDate)
    if (nextDate) {
      setMonth(nextDate)
      if (closeOnSelect) {
        setOpen(false)
      }
    }
  }

  return (
    <GlassPopover
      open={open}
      onOpenChange={setOpen}
      opening={opening}
      from={from}
    >
      <GlassPopoverTrigger
        disabled={disabled}
        size={size}
        className={cn("min-w-52 justify-start", className)}
      >
        <CalendarIcon aria-hidden="true" className="opacity-65" />
        <span className={cn(!selectedDate && "opacity-60")}>
          {selectedDate ? formatDate(selectedDate) : placeholder}
        </span>
      </GlassPopoverTrigger>

      <GlassPopoverContent
        over={over}
        className={cn("w-auto p-3.5", contentClassName)}
      >
        <div
          className={cn(
            "flex flex-col gap-3",
            presets?.length && "sm:flex-row sm:items-start"
          )}
        >
          {presets && presets.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-current/10 pb-2.5 sm:w-32 sm:flex-col sm:border-r sm:border-b-0 sm:pr-3 sm:pb-0">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  data-glass-pick=""
                  onClick={() => handleSelect(preset.date, false)}
                  className="flex h-8 cursor-pointer items-center rounded-xl px-2.5 text-left text-xs font-medium transition-colors hover:bg-current/10"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          <Calendar
            mode="single"
            month={month}
            onMonthChange={setMonth}
            selected={selectedDate}
            onSelect={(next) => handleSelect(next, true)}
            {...calendarProps}
            components={{
              Dropdown: GlassCalendarDropdown,
              ...calendarProps?.components,
            }}
            className={cn(
              "[--cell-size:--spacing(9)]",
              calendarProps?.className
            )}
          />
        </div>

        {showQuickActions && (
          <div className="flex items-center justify-between gap-2 border-t border-current/10 pt-2.5">
            <GlassButton
              size="sm"
              pull={false}
              onClick={() => handleSelect(new Date(), false)}
            >
              Today
            </GlassButton>
            <div className="flex items-center gap-1.5">
              {selectedDate && (
                <button
                  type="button"
                  data-glass-pick=""
                  onClick={() => handleSelect(undefined, false)}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-current/10 px-3.5 text-xs font-semibold transition-colors hover:bg-current/15"
                >
                  Clear
                </button>
              )}
              <GlassPopoverClose variant="solid" className="h-8 px-4 text-xs">
                Done
              </GlassPopoverClose>
            </div>
          </div>
        )}
      </GlassPopoverContent>
    </GlassPopover>
  )
}

export type GlassDateRangePickerProps = {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (range: DateRange | undefined) => void
  placeholder?: string
  numberOfMonths?: number
  opening?: GlassPopoverOpening
  from?: GlassPopupFrom
  over?: "center" | "edge"
  size?: "sm" | "default" | "lg"
  disabled?: boolean
  calendarProps?: Omit<
    React.ComponentProps<typeof Calendar>,
    "mode" | "selected" | "onSelect" | "numberOfMonths"
  >
  className?: string
  contentClassName?: string
}

/**
 * Liquid Glass Date Range Picker built with `GlassPopover`, `GlassButton`,
 * and `Calendar` (`mode="range"`).
 */
export function GlassDateRangePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select date range",
  numberOfMonths = 2,
  opening = "stretch",
  from = "bottom",
  over = "edge",
  size = "default",
  disabled = false,
  calendarProps,
  className,
  contentClassName,
}: GlassDateRangePickerProps): React.ReactElement {
  const [open, setOpen] = React.useState(false)
  const [internalRange, setInternalRange] = React.useState<
    DateRange | undefined
  >(defaultValue)

  const isControlled = value !== undefined
  const selectedRange = isControlled ? value : internalRange

  const handleSelect = (nextRange: DateRange | undefined) => {
    if (!isControlled) {
      setInternalRange(nextRange)
    }
    onValueChange?.(nextRange)
  }

  const label = selectedRange?.from
    ? selectedRange.to
      ? `${COMPACT_FORMATTER.format(selectedRange.from)} – ${DEFAULT_FORMATTER.format(selectedRange.to)}`
      : DEFAULT_FORMATTER.format(selectedRange.from)
    : placeholder

  const selectLastDays = (days: number) => {
    const end = new Date()
    const start = new Date()
    start.setDate(end.getDate() - days)
    handleSelect({ from: start, to: end })
  }

  return (
    <GlassPopover
      open={open}
      onOpenChange={setOpen}
      opening={opening}
      from={from}
    >
      <GlassPopoverTrigger
        disabled={disabled}
        size={size}
        className={cn("min-w-64 justify-start", className)}
      >
        <CalendarIcon aria-hidden="true" className="opacity-65" />
        <span className={cn(!selectedRange?.from && "opacity-60")}>
          {label}
        </span>
      </GlassPopoverTrigger>

      <GlassPopoverContent
        over={over}
        className={cn("w-auto p-3.5", contentClassName)}
      >
        <Calendar
          mode="range"
          defaultMonth={selectedRange?.from}
          numberOfMonths={numberOfMonths}
          selected={selectedRange}
          onSelect={handleSelect}
          {...calendarProps}
          components={{
            Dropdown: GlassCalendarDropdown,
            ...calendarProps?.components,
          }}
          className={cn("[--cell-size:--spacing(9)]", calendarProps?.className)}
        />

        <div className="flex items-center justify-between gap-2 border-t border-current/10 pt-2.5">
          <GlassButton size="sm" pull={false} onClick={() => selectLastDays(6)}>
            Last 7 days
          </GlassButton>
          <div className="flex items-center gap-1.5">
            {selectedRange?.from && (
              <button
                type="button"
                data-glass-pick=""
                onClick={() => handleSelect(undefined)}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-current/10 px-3.5 text-xs font-semibold transition-colors hover:bg-current/15"
              >
                Clear
              </button>
            )}
            <GlassPopoverClose variant="solid" className="h-8 px-4 text-xs">
              Apply
            </GlassPopoverClose>
          </div>
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  )
}

export default GlassDatePicker
