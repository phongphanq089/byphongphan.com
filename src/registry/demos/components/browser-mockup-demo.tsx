import { useState } from "react"

import {
  BrowserMockup,
  type BrowserMockupMode,
} from "@/registry/ui/device-mockup"
import { cn } from "@/shared/lib/utils"

const DEPLOYMENTS = [
  { id: "edge-01", env: "production", region: "sin1", latency: "14ms" },
  { id: "edge-02", env: "preview", region: "iad1", latency: "22ms" },
  { id: "edge-03", env: "staging", region: "fra1", latency: "19ms" },
] as const

export function BrowserMockupDemo() {
  const [mode, setMode] = useState<BrowserMockupMode>("default")
  const [activeTab, setActiveTab] = useState<"overview" | "telemetry">(
    "overview"
  )
  const [selectedDeployId, setSelectedDeployId] = useState<string>("edge-01")

  return (
    <div className="flex w-full flex-col items-center gap-6 py-2">
      <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
        {(["default", "simple"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMode(item)}
            className={cn(
              "rounded-md px-2.5 py-1 font-mono text-[11px] capitalize transition-colors",
              mode === item
                ? "bg-foreground font-medium text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <BrowserMockup
        url="byphongphan.com/studio"
        mode={mode}
        className="max-w-[760px] drop-shadow-xl"
      >
        <div className="flex h-full flex-col bg-background p-10 text-foreground">
          <div className="flex items-center justify-between border-b border-border pb-6">
            <div>
              <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                PP Identity · Edge Runtime
              </p>
              <h3 className="mt-1 text-2xl font-semibold tracking-tight">
                Deployment Matrix
              </h3>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card p-1">
              {(["overview", "telemetry"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "rounded-md px-3.5 py-1.5 text-sm font-medium capitalize transition-colors",
                    activeTab === tab
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-5">
            {DEPLOYMENTS.map((item) => {
              const selected = selectedDeployId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedDeployId(item.id)}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-6 text-left transition-colors",
                    selected
                      ? "border-foreground bg-card"
                      : "border-border bg-background hover:bg-card/60"
                  )}
                >
                  <span className="font-mono text-xs text-muted-foreground uppercase">
                    {item.region}
                  </span>
                  <span className="mt-2 text-lg font-semibold capitalize">
                    {item.env}
                  </span>
                  <span className="mt-4 font-mono text-2xl font-semibold tabular-nums">
                    {activeTab === "overview" ? item.latency : "99.98%"}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-auto flex items-center justify-between rounded-xl border border-border bg-card px-6 py-4">
            <span className="font-mono text-sm text-muted-foreground">
              Active node:{" "}
              <strong className="text-foreground">{selectedDeployId}</strong>
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              Mode: {mode}
            </span>
          </div>
        </div>
      </BrowserMockup>
    </div>
  )
}
