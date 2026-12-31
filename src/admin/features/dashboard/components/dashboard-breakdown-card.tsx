import { Globe2, Layers, MonitorSmartphone, Terminal } from "lucide-react"
import { useState } from "react"

import { AdminContentCard } from "@/admin"

import type {
  DashboardBreakdown,
  DashboardFilters,
  TrafficSourceItem,
} from "../types"

type BreakdownTab =
  "countries" | "devices" | "browsers" | "registry" | "sources"

interface DashboardBreakdownCardProps {
  breakdown: DashboardBreakdown
  sources: TrafficSourceItem[]
  filters: DashboardFilters
  onToggleFilter: (key: keyof DashboardFilters, value: string) => void
}

const TABS: { key: BreakdownTab; label: string }[] = [
  { key: "countries", label: "Countries" },
  { key: "devices", label: "Devices" },
  { key: "browsers", label: "Browsers" },
  { key: "sources", label: "Sources" },
  { key: "registry", label: "Registry" },
]

export function DashboardBreakdownCard({
  breakdown,
  sources,
  filters,
  onToggleFilter,
}: DashboardBreakdownCardProps) {
  const [tab, setTab] = useState<BreakdownTab>("countries")

  const totalSourceVisitors = sources.reduce((acc, s) => acc + s.value, 0)

  const rows: {
    name: string
    sub?: string
    count: number
    sharePct: number
    filterKey?: keyof DashboardFilters
    isActive?: boolean
  }[] = (() => {
    switch (tab) {
      case "countries":
        return breakdown.countries.map((c) => ({
          name: c.name,
          sub: c.code,
          count: c.visitors,
          sharePct: c.sharePct,
          filterKey: "country" as const,
          isActive: filters.country === c.name,
        }))
      case "devices":
        return breakdown.devices.map((d) => ({
          name: d.name,
          count: d.visitors,
          sharePct: d.sharePct,
          filterKey: "device" as const,
          isActive: filters.device === d.name,
        }))
      case "browsers":
        return breakdown.browsers.map((b) => ({
          name: b.name,
          count: b.visitors,
          sharePct: b.sharePct,
        }))
      case "sources":
        return sources.map((s) => ({
          name: s.name,
          count: s.value,
          sharePct:
            totalSourceVisitors > 0
              ? Math.round((s.value / totalSourceVisitors) * 100)
              : 0,
          filterKey: "source" as const,
          isActive: filters.source === s.name,
        }))
      case "registry":
        return breakdown.registryEvents.map((r) => ({
          name: r.label,
          sub: r.event,
          count: r.count,
          sharePct: r.sharePct,
        }))
    }
  })()

  const Icon =
    tab === "countries"
      ? Globe2
      : tab === "devices" || tab === "browsers"
        ? MonitorSmartphone
        : tab === "registry"
          ? Terminal
          : Layers

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4 text-muted-foreground" />
          <span>Audience &amp; Telemetry</span>
        </span>
      }
      description="Click a country, device, or source row to cross-filter"
      minHeight="min-h-0"
      padding="default"
      className="h-full"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border/60 bg-muted/20 p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                tab === t.key
                  ? "bg-background text-foreground shadow-xs ring-1 ring-border/70"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {rows.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No breakdown data for the selected filters.
            </p>
          ) : (
            rows.map((row) => {
              const clickable = Boolean(row.filterKey)
              return (
                <button
                  key={`${tab}-${row.name}`}
                  type="button"
                  disabled={!clickable}
                  onClick={() => {
                    if (row.filterKey) {
                      onToggleFilter(row.filterKey, row.name)
                    }
                  }}
                  className={`relative flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    row.isActive
                      ? "border-amber-500/50 bg-amber-500/10"
                      : clickable
                        ? "border-border/50 bg-muted/10 hover:border-border hover:bg-muted/30"
                        : "cursor-default border-border/50 bg-muted/10"
                  }`}
                >
                  <div
                    style={{ width: `${Math.max(4, row.sharePct)}%` }}
                    className="pointer-events-none absolute inset-y-1 left-1 rounded-md bg-primary/[0.05]"
                  />
                  <div className="relative flex min-w-0 items-center gap-2">
                    <span className="truncate font-medium text-foreground">
                      {row.name}
                    </span>
                    {row.sub && (
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {row.sub}
                      </span>
                    )}
                  </div>
                  <div className="relative flex shrink-0 items-center gap-3 font-mono tabular-nums">
                    <span className="font-semibold text-foreground">
                      {row.count.toLocaleString()}
                    </span>
                    <span className="w-9 text-right text-[11px] text-muted-foreground">
                      {row.sharePct}%
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>
    </AdminContentCard>
  )
}
