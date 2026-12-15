import { Columns2 } from "lucide-react"
import { useState } from "react"

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui"
import { cn } from "../utils/cn"

export interface LayoutPreset {
  id: string
  label: string
  templateColumns: string
  columns: number
}

const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: "2-equal",
    label: "2 columns (50 / 50)",
    templateColumns: "1fr 1fr",
    columns: 2,
  },
  {
    id: "2-sidebar-left",
    label: "2 columns (25 / 75)",
    templateColumns: "1fr 3fr",
    columns: 2,
  },
  {
    id: "3-equal",
    label: "3 columns (33 / 33 / 33)",
    templateColumns: "1fr 1fr 1fr",
    columns: 3,
  },
  {
    id: "3-center-wide",
    label: "3 columns (25 / 50 / 25)",
    templateColumns: "1fr 2fr 1fr",
    columns: 3,
  },
]

interface InsertLayoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onInsert: (preset: LayoutPreset) => void
}

export function InsertLayoutDialog({
  open,
  onOpenChange,
  onInsert,
}: InsertLayoutDialogProps) {
  const [selectedId, setSelectedId] = useState<string>(LAYOUT_PRESETS[0].id)

  const handleConfirm = () => {
    const preset =
      LAYOUT_PRESETS.find((item) => item.id === selectedId) ?? LAYOUT_PRESETS[0]
    onInsert(preset)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-4 sm:max-w-md">
        <DialogHeader className="flex-row items-center gap-3 pr-8">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40">
            <Columns2 className="size-4 text-violet-400" />
          </div>
          <div>
            <DialogTitle className="text-base">
              Insert Columns Layout
            </DialogTitle>
            <DialogDescription className="text-xs">
              Choose a multi-column grid arrangement
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2.5">
          {LAYOUT_PRESETS.map((preset) => {
            const isSelected = selectedId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedId(preset.id)}
                className={cn(
                  "flex flex-col gap-2 rounded-xl border p-3 text-left transition-colors",
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-border/70 bg-muted/20 hover:border-border hover:bg-muted/40"
                )}
              >
                <div
                  className="grid h-10 w-full gap-1.5"
                  style={{ gridTemplateColumns: preset.templateColumns }}
                >
                  {Array.from({ length: preset.columns }).map((_, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "rounded-md border",
                        isSelected
                          ? "border-primary/50 bg-primary/20"
                          : "border-border/70 bg-background/60"
                      )}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-foreground">
                  {preset.label}
                </span>
              </button>
            )
          })}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={handleConfirm}>
            Insert Layout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
