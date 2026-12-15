/* eslint-disable react-hooks/set-state-in-effect */
import { AppWindow, Check, Columns2, Layers, Search, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { BLOG_DEMOS } from "@/content/blog-demos"
import type { BlogDemoCategory } from "@/content/blog-demos/types"

import type { ShowcasePayload } from "../nodes/showcase-node"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Label,
} from "../ui"
import { cn } from "../utils/cn"

const CATEGORY_LABELS: Record<BlogDemoCategory, string> = {
  ui: "UI",
  animation: "Animation",
  interaction: "Interaction",
  layout: "Layout",
}

const CATEGORY_FILTERS: Array<{ id: "all" | BlogDemoCategory; label: string }> =
  [
    { id: "all", label: "All" },
    { id: "ui", label: "UI" },
    { id: "animation", label: "Animation" },
    { id: "interaction", label: "Interaction" },
    { id: "layout", label: "Layout" },
  ]

interface InsertShowcaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode?: "insert" | "edit"
  initialDemoId?: string
  initialTitle?: string
  onInsert: (payload: ShowcasePayload) => void
}

export function InsertShowcaseDialog({
  open,
  onOpenChange,
  mode = "insert",
  initialDemoId = "",
  initialTitle = "",
  onInsert,
}: InsertShowcaseDialogProps) {
  const [selectedId, setSelectedId] = useState(
    initialDemoId || BLOG_DEMOS[0]?.id || ""
  )
  const [customTitle, setCustomTitle] = useState(initialTitle)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<"all" | BlogDemoCategory>("all")

  useEffect(() => {
    if (open) {
      setSelectedId(initialDemoId || BLOG_DEMOS[0]?.id || "")
      setCustomTitle(initialTitle)
      setQuery("")
      setCategory("all")
    }
  }, [open, initialDemoId, initialTitle])

  const filteredDemos = useMemo(() => {
    const q = query.trim().toLowerCase()
    return BLOG_DEMOS.filter((demo) => {
      if (category !== "all" && demo.category !== category) return false
      if (!q) return true
      return (
        demo.title.toLowerCase().includes(q) ||
        demo.description.toLowerCase().includes(q) ||
        demo.category.toLowerCase().includes(q) ||
        demo.id.toLowerCase().includes(q)
      )
    })
  }, [query, category])

  const handleConfirm = () => {
    if (!selectedId) return
    const trimmedTitle = customTitle.trim()
    onInsert({
      demoId: selectedId,
      title: trimmedTitle || undefined,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        {/* Header */}
        <DialogHeader className="flex-row items-center gap-3 border-b border-border/60 px-5 py-4 pr-12">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/50">
            <AppWindow className="size-4 text-foreground/80" />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-sm font-semibold">
              {mode === "edit"
                ? "Edit Interactive Showcase"
                : "Insert Interactive Showcase"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Choose a live React component or 2-column comparison for this
              post.
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Body */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 py-4">
          {/* Search + Category Pills */}
          <div className="space-y-2.5">
            <InputGroup className="h-9">
              <InputGroupAddon align="inline-start">
                <Search className="size-3.5 text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search demos..."
                className="text-xs"
              />
              {query && (
                <InputGroupAddon align="inline-end">
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                </InputGroupAddon>
              )}
            </InputGroup>

            <div className="flex flex-wrap items-center gap-1">
              {CATEGORY_FILTERS.map((item) => {
                const active = category === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                      active
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Demo List */}
          <div className="max-h-60 divide-y divide-border/50 overflow-y-auto rounded-lg border border-border/70 bg-muted/15">
            {filteredDemos.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-foreground">
                No demos match your filter.
              </div>
            ) : (
              filteredDemos.map((demo) => {
                const isSelected = demo.id === selectedId
                const isComparison = demo.kind === "comparison"
                return (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => setSelectedId(demo.id)}
                    className={cn(
                      "group flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors",
                      isSelected ? "bg-muted/70" : "hover:bg-muted/40"
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-md border transition-colors",
                        isSelected
                          ? "border-foreground/20 bg-background text-foreground shadow-2xs"
                          : "border-border/60 bg-background/60 text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      {isComparison ? (
                        <Columns2 className="size-3.5" />
                      ) : (
                        <Layers className="size-3.5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-medium text-foreground">
                          {demo.title}
                        </span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {CATEGORY_LABELS[demo.category]} ·{" "}
                          {isComparison ? "2-col" : "Single"}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {demo.description}
                      </p>
                    </div>

                    <div className="flex size-5 shrink-0 items-center justify-center">
                      {isSelected && (
                        <Check className="size-3.5 text-foreground" />
                      )}
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {/* Custom Title */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="lexical-showcase-title" className="text-xs">
                Custom Title
              </Label>
              <span className="text-[11px] text-muted-foreground">
                Optional
              </span>
            </div>
            <Input
              id="lexical-showcase-title"
              placeholder="Defaults to demo title"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && selectedId) {
                  e.preventDefault()
                  handleConfirm()
                }
              }}
              className="h-8.5 rounded-lg text-xs"
            />
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="border-t border-border/60 bg-muted/20 px-5 py-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!selectedId}
            onClick={handleConfirm}
          >
            {mode === "edit" ? "Save Changes" : "Insert Showcase"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
