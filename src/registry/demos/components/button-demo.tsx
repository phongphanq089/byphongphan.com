import { ChevronLeft, Download, Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { Button, type ButtonProps } from "@/registry/ui/button"

type ButtonShape = NonNullable<ButtonProps["shape"]>

const SHAPES: Array<{
  value: ButtonShape
  label: string
  radius: string
}> = [
  { value: "rounded", label: "Rounded", radius: "12px" },
  { value: "square", label: "Square", radius: "0px" },
  { value: "pill", label: "Pill", radius: "9999px" },
  { value: "subtle", label: "Subtle", radius: "4px" },
  { value: "soft", label: "Soft", radius: "8px" },
]

export function ButtonDemo() {
  const [shape, setShape] = useState<ButtonShape>("rounded")
  const [publishing, setPublishing] = useState(false)
  const [saving, setSaving] = useState(false)

  const activeShape = SHAPES.find((item) => item.value === shape) ?? SHAPES[0]

  const handlePublish = () => {
    setPublishing(true)
    setTimeout(() => setPublishing(false), 1600)
  }

  const handleSave = () => {
    setSaving(true)
    setTimeout(() => setSaving(false), 1600)
  }

  return (
    <div className="flex w-full flex-col items-center justify-center gap-6 p-6">
      <div className="flex flex-col items-center gap-1.5 text-center">
        <p className="text-sm font-medium tracking-tight text-foreground">
          One set. Any shape.
        </p>
        <span className="inline-flex items-center rounded-sm border border-border bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          radius {activeShape.radius}
        </span>
      </div>

      {/* Unified action set inheriting the selected shape */}
      <div className="flex max-w-md flex-col items-center gap-2.5">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button shape={shape} variant="secondary">
            <Plus />
            Keep Article
          </Button>
          <Button shape={shape} variant="destructive-soft">
            <Trash2 />
            Delete
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button shape={shape} variant="outline">
            <ChevronLeft />
            Back
          </Button>
          <Button shape={shape} variant="info-soft">
            Export PDF
            <Download />
          </Button>
          <Button
            loading={publishing}
            loadingPlacement="start"
            onClick={handlePublish}
            shape={shape}
          >
            {publishing ? "Publishing" : "Publish"}
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button shape={shape} variant="ghost">
            Cancel
          </Button>
          <Button loading={saving} onClick={handleSave} shape={shape}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button aria-label="Edit" shape={shape} size="icon" variant="outline">
            <Pencil />
          </Button>
        </div>
      </div>

      {/* Interactive Shape Switcher */}
      <div
        aria-label="Button shape"
        className="inline-flex flex-wrap items-center justify-center gap-1 rounded-lg border border-border bg-card p-1 shadow-xs"
        role="radiogroup"
      >
        {SHAPES.map((item) => {
          const isSelected = item.value === shape
          return (
            <button
              aria-checked={isSelected}
              className={
                isSelected
                  ? "cursor-pointer rounded-md bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors"
                  : "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              }
              key={item.value}
              onClick={() => setShape(item.value)}
              role="radio"
              type="button"
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Size scale with optical radius clamping */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-border/60 pt-4">
        <Button shape={shape} size="xs" variant="outline">
          XS
        </Button>
        <Button shape={shape} size="sm" variant="outline">
          Small
        </Button>
        <Button shape={shape} size="default" variant="outline">
          Default
        </Button>
        <Button shape={shape} size="lg" variant="outline">
          Large
        </Button>
        <Button shape={shape} size="xl" variant="outline">
          XL
        </Button>
        <Button
          aria-label="Add item"
          shape={shape}
          size="icon"
          variant="outline"
        >
          <Plus />
        </Button>
      </div>
    </div>
  )
}

export default ButtonDemo
