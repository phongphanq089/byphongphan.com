import { Highlighter } from "lucide-react"
import { useState } from "react"

import { Button, Popover, PopoverContent, PopoverTrigger } from "../ui"
import { cn } from "../utils/cn"

const TEXT_COLOR_PRESETS = [
  "#000000",
  "#3b4252",
  "#6c757d",
  "#a3aab2",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#ffffff",
  "#fce7e1",
  "#fde8c8",
  "#fef3c7",
  "#d1fae5",
  "#cffafe",
  "#dbeafe",
  "#e0e7ff",
  "#ede9fe",
  "#fce7f3",
] as const

interface TextColorPickerProps {
  mode?: "text" | "background"
  value: string
  onChange: (color: string) => void
}

export function TextColorPicker({
  mode = "text",
  value,
  onChange,
}: TextColorPickerProps) {
  const [open, setOpen] = useState(false)
  const normalizedValue = value.trim().toLowerCase()
  const isBackground = mode === "background"
  const label = isBackground ? "Background Color" : "Text Color"

  const handleSelect = (color: string) => {
    onChange(color)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant={normalizedValue ? "secondary" : "ghost"}
            size="icon-sm"
            title={label}
            aria-label={label}
            className="flex-col gap-0.5"
          >
            {isBackground ? (
              <Highlighter className="size-3" />
            ) : (
              <span className="text-xs leading-none font-semibold">A</span>
            )}
            <span
              className="h-0.5 w-3.5 rounded-full"
              style={{ backgroundColor: normalizedValue || "currentColor" }}
            />
          </Button>
        }
      />

      <PopoverContent align="start" className="w-56 p-3">
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold text-foreground">{label}</span>

          {/* Bảng màu preset 6 cột */}
          <div className="grid grid-cols-6 gap-2">
            {TEXT_COLOR_PRESETS.map((color) => {
              const isActive = normalizedValue === color.toLowerCase()
              return (
                <button
                  key={color}
                  type="button"
                  title={color}
                  aria-label={`Set text color ${color}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelect(color)}
                  className={cn(
                    "size-6 rounded-md border border-border/70 transition-transform hover:scale-110",
                    isActive &&
                      "ring-2 ring-primary ring-offset-2 ring-offset-popover"
                  )}
                  style={{ backgroundColor: color }}
                />
              )
            })}
          </div>

          {/* Đường kẻ + Reset / Custom */}
          <div className="flex items-center justify-between border-t border-border/70 pt-2.5">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect("")}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Reset
            </button>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground">
              <span>Custom</span>
              <input
                type="color"
                value={normalizedValue || "#000000"}
                onChange={(e) => onChange(e.target.value)}
                className="size-5 cursor-pointer rounded border border-border bg-transparent p-0"
              />
            </label>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
