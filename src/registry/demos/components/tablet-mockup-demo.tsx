import { useState } from "react"

import {
  TabletMockup,
  type TabletFrameVariant,
  type TabletOrientation,
} from "@/registry/ui/device-mockup"
import { cn } from "@/shared/lib/utils"

const TABLET_SWATCHES: {
  id: TabletFrameVariant
  label: string
  swatch: string
}[] = [
  { id: "silver", label: "Silver", swatch: "bg-[#dcdce0]" },
  { id: "spaceGray", label: "Space Gray", swatch: "bg-[#65656a]" },
  { id: "spaceBlack", label: "Space Black", swatch: "bg-[#2e2e32]" },
  { id: "starlight", label: "Starlight", swatch: "bg-[#e3d7bd]" },
  { id: "blue", label: "Blue", swatch: "bg-[#87afcf]" },
]

const NODES = [
  { id: "sin1", name: "Singapore", latency: "14ms" },
  { id: "iad1", name: "Washington", latency: "22ms" },
] as const

export function TabletMockupDemo() {
  const [variant, setVariant] = useState<TabletFrameVariant>("silver")
  const [orientation, setOrientation] = useState<TabletOrientation>("portrait")
  const [cropped, setCropped] = useState(false)
  const [selectedNode, setSelectedNode] = useState<string>("sin1")

  return (
    <div className="flex w-full flex-col items-center gap-6 py-2">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-border bg-card p-1.5">
        <div className="flex items-center gap-1">
          {(["portrait", "landscape"] as const).map((ori) => (
            <button
              key={ori}
              type="button"
              onClick={() => setOrientation(ori)}
              className={cn(
                "rounded-md px-2 py-1 font-mono text-[11px] capitalize transition-colors",
                orientation === ori
                  ? "bg-foreground font-medium text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {ori}
            </button>
          ))}
        </div>

        <span className="h-4 w-px bg-border" aria-hidden="true" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCropped(false)}
            className={cn(
              "rounded-md px-2 py-1 font-mono text-[11px] transition-colors",
              !cropped
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Full
          </button>
          <button
            type="button"
            onClick={() => setCropped(true)}
            className={cn(
              "rounded-md px-2 py-1 font-mono text-[11px] transition-colors",
              cropped
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Cropped (0.65)
          </button>
        </div>

        <span className="h-4 w-px bg-border" aria-hidden="true" />

        <div className="flex items-center gap-1.5 px-1">
          {TABLET_SWATCHES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              title={item.label}
              onClick={() => setVariant(item.id)}
              className={cn(
                "size-3.5 rounded-full border border-border transition-transform",
                item.swatch,
                variant === item.id &&
                  "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-card"
              )}
            />
          ))}
        </div>
      </div>

      <TabletMockup
        variant={variant}
        orientation={orientation}
        visibleRatio={cropped ? 0.65 : 1}
        className={cn(
          "transition-all duration-300",
          orientation === "landscape" ? "max-w-[540px]" : "max-w-[340px]"
        )}
      >
        <div className="flex h-full flex-col bg-background p-6 text-foreground">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              Editorial Reader
            </span>
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {orientation}
            </span>
          </div>

          <div className="mt-5 flex-1 space-y-3">
            <h4 className="text-lg leading-snug font-semibold tracking-tight">
              Hardware Framing & Proportional Scaling
            </h4>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Preview responsive editorial layouts inside anodized aluminum
              proportions with optional top-aligned cropping.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {NODES.map((node) => {
                const selected = selectedNode === node.id
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNode(node.id)}
                    className={cn(
                      "rounded-lg border p-3 text-left transition-colors",
                      selected
                        ? "border-foreground bg-card"
                        : "border-border bg-background"
                    )}
                  >
                    <div className="font-mono text-[10px] text-muted-foreground uppercase">
                      {node.id}
                    </div>
                    <div className="mt-1 text-xs font-medium">{node.name}</div>
                    <div className="mt-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                      {node.latency}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-border pt-3 font-mono text-[10px] text-muted-foreground">
            <span>Finish: {variant}</span>
            <span>{selectedNode}</span>
          </div>
        </div>
      </TabletMockup>
    </div>
  )
}
