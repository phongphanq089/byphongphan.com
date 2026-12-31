import NumberFlow from "@number-flow/react"
import {
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  GitCompareArrows,
} from "lucide-react"
import { useState } from "react"

import { Button } from "@/shared/ui/core/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/core/dropdown-menu"

import type {
  DashboardDataset,
  DashboardFilters,
  DashboardMetricKey,
  DashboardRange,
  MetricDelta,
} from "../types"
import { DashboardDotMatrixChart } from "./dashboard-dot-matrix-chart"
import { exportDashboardCsv, exportDashboardJson } from "./dashboard-export"

interface DashboardAnalyticsHeroProps {
  dataset: DashboardDataset
  range: DashboardRange
  filters?: DashboardFilters
  selectedDate?: string
  onSelectDate?: (dateKey: string) => void
}

const METRIC_TABS: {
  key: DashboardMetricKey
  label: string
  unitLabel: string
}[] = [
  { key: "views", label: "Views", unitLabel: "views" },
  { key: "visitors", label: "Visitors", unitLabel: "visitors" },
  { key: "time", label: "Time", unitLabel: "avg time" },
  { key: "clicks", label: "Clicks", unitLabel: "clicks" },
  { key: "shares", label: "Shares", unitLabel: "shares" },
  { key: "registry", label: "Registry", unitLabel: "copies" },
]

function DeltaBadge({
  meta,
  invertPolarity = false,
}: {
  meta: MetricDelta
  invertPolarity?: boolean
}) {
  if (meta.isNew) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-500">
        <span aria-hidden="true">▲</span>
        <span>new</span>
      </span>
    )
  }

  const pct = meta.deltaPct ?? 0
  const isPositive = pct >= 0
  const isGood = invertPolarity ? !isPositive : isPositive

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums ${
        isGood ? "text-emerald-500" : "text-rose-500"
      }`}
    >
      <span aria-hidden="true">{isPositive ? "▲" : "▼"}</span>
      <span>{meta.formattedDelta.replace(/\s+vs prev.*/i, "")}</span>
    </span>
  )
}

function formatDurationSec(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0s"
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
}

export function DashboardAnalyticsHero({
  dataset,
  range,
  filters,
  selectedDate,
  onSelectDate,
}: DashboardAnalyticsHeroProps) {
  const [activeMetric, setActiveMetric] =
    useState<DashboardMetricKey>("visitors")
  const [compareEnabled, setCompareEnabled] = useState(false)

  const { kpis } = dataset
  const activeTabMeta =
    METRIC_TABS.find((t) => t.key === activeMetric) ?? METRIC_TABS[1]
  const summary = kpis.summaries[activeMetric]

  const kpiCards: {
    id: string
    label: string
    metricKey?: DashboardMetricKey
    numericValue?: number
    suffix?: string
    displayValue?: string
    meta: MetricDelta
    invertPolarity?: boolean
  }[] = [
    {
      id: "visitors",
      label: "Visitors",
      metricKey: "visitors",
      numericValue: kpis.visitors,
      meta: kpis.visitorsMeta,
    },
    {
      id: "views",
      label: "Page views",
      metricKey: "views",
      numericValue: kpis.pageviews,
      meta: kpis.pageviewsMeta,
    },
    {
      id: "time",
      label: "Avg time on page",
      metricKey: "time",
      displayValue: kpis.avgDuration,
      meta: kpis.avgDurationMeta,
    },
    {
      id: "clicks",
      label: "Clicks",
      metricKey: "clicks",
      numericValue: kpis.clicks,
      meta: kpis.clicksMeta,
    },
    {
      id: "bounce",
      label: "Bounce rate",
      numericValue: kpis.bounceRateNum,
      suffix: "%",
      meta: kpis.bounceRateMeta,
      invertPolarity: true,
    },
  ]

  const formatSummaryVal = (val: number) => {
    if (activeMetric === "time") {
      return formatDurationSec(val)
    }
    return val.toLocaleString(undefined, {
      maximumFractionDigits: 1,
    })
  }

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs sm:p-5">
      {/* Tier 1: 5 Interactive KPI Cells */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const isSelected =
            card.metricKey !== undefined && card.metricKey === activeMetric
          const clickable = card.metricKey !== undefined

          return (
            <button
              key={card.id}
              type="button"
              disabled={!clickable}
              onClick={() => {
                if (card.metricKey) setActiveMetric(card.metricKey)
              }}
              className={`group flex flex-col justify-between rounded-xl border px-3.5 py-3 text-left transition-all ${
                isSelected
                  ? "border-border bg-muted/45 shadow-xs"
                  : clickable
                    ? "border-transparent bg-transparent hover:border-border/60 hover:bg-muted/25"
                    : "cursor-default border-transparent bg-transparent"
              }`}
            >
              <span className="text-xs font-medium text-muted-foreground">
                {card.label}
              </span>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-[26px]">
                  {card.displayValue !== undefined ? (
                    card.displayValue
                  ) : (
                    <NumberFlow
                      value={card.numericValue ?? 0}
                      suffix={card.suffix}
                      format={{ maximumFractionDigits: 1 }}
                    />
                  )}
                </span>
                <DeltaBadge
                  meta={card.meta}
                  invertPolarity={card.invertPolarity}
                />
              </div>
            </button>
          )
        })}
      </div>

      {/* Tier 2: Secondary Summary Strip */}
      <div className="mt-3 grid grid-cols-2 divide-y divide-border/60 rounded-xl border border-border/60 bg-muted/15 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {[
          { label: "Today", value: summary.today },
          { label: "Last 7 days", value: summary.last7d },
          { label: "All time", value: summary.allTime },
          { label: "Daily average", value: summary.dailyAvg },
        ].map((cell) => (
          <div key={cell.label} className="px-4 py-3">
            <p className="text-[11px] font-medium text-muted-foreground">
              {cell.label} · {activeTabMeta.unitLabel}
            </p>
            <p className="mt-1 font-mono text-lg font-bold tracking-tight text-foreground tabular-nums">
              {formatSummaryVal(cell.value)}
            </p>
          </div>
        ))}
      </div>

      {/* Controls & Metric Switcher Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-xs font-semibold text-foreground">
            <span className="h-3.5 w-0.5 rounded-full bg-amber-400" />
            <span>{activeTabMeta.label}</span>
          </div>

          <div className="inline-flex flex-wrap items-center gap-0.5 rounded-lg border border-border/60 bg-muted/20 p-1">
            {METRIC_TABS.map((tab) => {
              const active = tab.key === activeMetric
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveMetric(tab.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-background text-foreground shadow-xs ring-1 ring-border/70"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={compareEnabled ? "secondary" : "outline"}
            onClick={() => setCompareEnabled((prev) => !prev)}
            className="h-8 gap-1.5 px-2.5 text-xs"
          >
            <GitCompareArrows className="size-3.5" />
            <span>Compare</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1.5 px-2.5 text-xs"
                />
              }
            >
              <Download className="size-3.5" />
              <span>Export</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem
                onClick={() =>
                  exportDashboardCsv(dataset, range, activeMetric, filters)
                }
              >
                <FileSpreadsheet className="size-3.5 text-muted-foreground" />
                <span>Export CSV</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => exportDashboardJson(dataset, range, filters)}
              >
                <FileJson className="size-3.5 text-muted-foreground" />
                <span>Export JSON</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Dot-Matrix Area Chart */}
      <div className="mt-4">
        <DashboardDotMatrixChart
          data={dataset.traffic}
          metric={activeMetric}
          compareEnabled={compareEnabled}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          height={310}
        />
      </div>
    </section>
  )
}
