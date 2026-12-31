import { useState } from "react"

import {
  MobileMockup,
  type MobileMockupFinish,
} from "@/registry/ui/device-mockup"
import { cn } from "@/shared/lib/utils"

const MOBILE_SWATCHES: {
  id: MobileMockupFinish
  label: string
  swatch: string
}[] = [
  { id: "naturalTitanium", label: "Natural Titanium", swatch: "bg-[#a8a49c]" },
  { id: "blackTitanium", label: "Black Titanium", swatch: "bg-[#2b2b2e]" },
  { id: "whiteTitanium", label: "White Titanium", swatch: "bg-[#e4e4e1]" },
  { id: "desertTitanium", label: "Desert Titanium", swatch: "bg-[#bfa892]" },
]

const DEPLOYMENTS = [
  { id: "edge-01", env: "production", region: "sin1", latency: "14ms" },
  { id: "edge-02", env: "preview", region: "iad1", latency: "22ms" },
  { id: "edge-03", env: "staging", region: "fra1", latency: "19ms" },
] as const

export function MobileMockupDemo() {
  const [finish, setFinish] = useState<MobileMockupFinish>("naturalTitanium")
  const [selectedDeployId, setSelectedDeployId] = useState<string>("edge-01")

  return (
    <div className="flex w-full flex-col items-center gap-6 py-2">
      <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5">
        <span className="font-mono text-[11px] text-muted-foreground">
          Finish
        </span>
        <span className="h-3.5 w-px bg-border" aria-hidden="true" />
        <div className="flex items-center gap-1.5">
          {MOBILE_SWATCHES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              title={item.label}
              onClick={() => setFinish(item.id)}
              className={cn(
                "size-3.5 rounded-full border border-border transition-transform",
                item.swatch,
                finish === item.id &&
                  "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-card"
              )}
            />
          ))}
        </div>
      </div>

      <MobileMockup finish={finish} className="max-w-[270px] drop-shadow-xl">
        <div className="flex h-full flex-col bg-background px-6 pt-20 pb-8 text-foreground">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
              Status
            </span>
            <span className="rounded-sm border border-border bg-card px-2 py-0.5 font-mono text-[11px]">
              Live
            </span>
          </div>

          <h4 className="mt-4 text-3xl font-semibold tracking-tight">
            Edge Nodes
          </h4>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap a node to inspect live latency inside the mobile viewport.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            {DEPLOYMENTS.map((item) => {
              const selected = selectedDeployId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedDeployId(item.id)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-4 text-left transition-colors",
                    selected
                      ? "border-foreground bg-card"
                      : "border-border bg-background"
                  )}
                >
                  <div>
                    <div className="text-base font-medium capitalize">
                      {item.env}
                    </div>
                    <div className="font-mono text-xs text-muted-foreground uppercase">
                      {item.region}
                    </div>
                  </div>
                  <span className="font-mono text-base font-semibold tabular-nums">
                    {item.latency}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-auto rounded-xl border border-border bg-card p-4 font-mono text-xs text-muted-foreground">
            Selected:{" "}
            <span className="text-foreground">{selectedDeployId}</span>
          </div>
        </div>
      </MobileMockup>
    </div>
  )
}
