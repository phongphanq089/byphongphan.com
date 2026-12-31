import { RefreshCw, X } from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import { AdminDateRangePicker, AdminErrorState, AdminPageHeader } from "@/admin"
import { Button } from "@/shared/ui/core/button"

import { DashboardAnalyticsHero } from "./components/dashboard-analytics-hero"
import { DashboardBreakdownCard } from "./components/dashboard-breakdown-card"
import { DashboardEngagementChart } from "./components/dashboard-engagement-chart"
import { DashboardLoadingSkeleton } from "./components/dashboard-loading-skeleton"
import { DashboardPostHogCard } from "./components/dashboard-posthog-card"
import { DashboardRealtimePill } from "./components/dashboard-realtime-pill"
import { DashboardSourcesChart } from "./components/dashboard-sources-chart"
import { DashboardTopPagesCard } from "./components/dashboard-top-pages-card"
import type {
  DashboardFilters,
  DashboardQueryInput,
  DashboardRange,
} from "./types"
import { useDashboardOverviewQuery } from "./use-dashboard"

const RANGE_OPTIONS: { value: DashboardRange; label: string }[] = [
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "90d" },
  { value: "all", label: "All" },
]

function getDefaultCustomDates() {
  const to = new Date()
  const from = new Date(to.getTime() - 13 * 86_400_000)
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

export function AdminDashboardView() {
  const defaults = useMemo(() => getDefaultCustomDates(), [])
  const [range, setRange] = useState<DashboardRange>("30d")
  const [appliedCustom, setAppliedCustom] = useState(defaults)
  const [filters, setFilters] = useState<DashboardFilters>({})

  const queryInput = useMemo<DashboardQueryInput>(() => {
    const cleanFilters: DashboardFilters = {}
    if (filters.path) cleanFilters.path = filters.path
    if (filters.source) cleanFilters.source = filters.source
    if (filters.country) cleanFilters.country = filters.country
    if (filters.device) cleanFilters.device = filters.device
    if (filters.date) cleanFilters.date = filters.date

    return {
      range,
      ...(range === "custom"
        ? { from: appliedCustom.from, to: appliedCustom.to }
        : {}),
      ...(Object.keys(cleanFilters).length > 0
        ? { filters: cleanFilters }
        : {}),
    }
  }, [appliedCustom.from, appliedCustom.to, filters, range])

  const { data, isPending, isFetching, isError, error, refetch } =
    useDashboardOverviewQuery(queryInput)

  const toggleFilter = useCallback(
    (key: keyof DashboardFilters, value: string) => {
      setFilters((prev) => ({
        ...prev,
        [key]: prev[key] === value ? undefined : value,
      }))
    },
    []
  )

  const clearAllFilters = useCallback(() => {
    setFilters({})
  }, [])

  const activeFilterEntries = useMemo(() => {
    const entries: {
      key: keyof DashboardFilters
      label: string
      value: string | undefined
    }[] = [
      { key: "path", label: "Page", value: filters.path },
      { key: "source", label: "Source", value: filters.source },
      { key: "country", label: "Country", value: filters.country },
      { key: "device", label: "Device", value: filters.device },
      { key: "date", label: "Date", value: filters.date },
    ]
    return entries.filter(
      (
        entry
      ): entry is {
        key: keyof DashboardFilters
        label: string
        value: string
      } => Boolean(entry.value)
    )
  }, [filters])

  const header = (
    <AdminPageHeader
      title="Dashboard Overview"
      description="Portfolio analytics, dot-matrix trends, realtime visitors, and PostHog telemetry."
      breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Overview" }]}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <DashboardRealtimePill
            onSelectPath={(path) => toggleFilter("path", path)}
          />

          <div className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-border/70 bg-muted/40 p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                type="button"
                size="sm"
                variant={range === opt.value ? "secondary" : "ghost"}
                onClick={() => setRange(opt.value)}
                className="h-7 px-2.5 text-xs"
              >
                {opt.label}
              </Button>
            ))}

            <AdminDateRangePicker
              from={appliedCustom.from}
              to={appliedCustom.to}
              active={range === "custom"}
              onApply={(next) => {
                setAppliedCustom(next)
                setRange("custom")
              }}
            />
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh analytics"
            className="h-8 w-8 p-0"
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      }
    />
  )

  if (isPending) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        {header}
        <DashboardLoadingSkeleton />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        {header}
        <AdminErrorState
          title="Failed to load PostHog analytics"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  const { dataset, configured, projectId } = data

  return (
    <div className="flex flex-1 flex-col gap-6">
      {header}

      {activeFilterEntries.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2 text-xs">
          <span className="font-medium text-muted-foreground">
            Active filters:
          </span>
          {activeFilterEntries.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => toggleFilter(entry.key, entry.value)}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-background px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span className="text-muted-foreground">{entry.label}:</span>
              <span className="font-mono">{entry.value}</span>
              <X className="size-3 text-muted-foreground" />
            </button>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="ml-auto h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear all
          </Button>
        </div>
      )}

      <DashboardAnalyticsHero
        dataset={dataset}
        range={range}
        filters={filters}
        selectedDate={filters.date}
        onSelectDate={(dateKey) => toggleFilter("date", dateKey)}
      />

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <DashboardTopPagesCard
            pages={dataset.topPages}
            activePath={filters.path}
            onSelectPath={(path) => toggleFilter("path", path)}
          />
        </div>

        <div className="xl:col-span-5">
          <DashboardBreakdownCard
            breakdown={dataset.breakdown}
            sources={dataset.sources}
            filters={filters}
            onToggleFilter={toggleFilter}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <DashboardEngagementChart data={dataset.engagement} />
        </div>

        <div className="xl:col-span-5">
          <DashboardSourcesChart
            data={dataset.sources}
            activeSource={filters.source}
            onSelectSource={(source) => toggleFilter("source", source)}
          />
        </div>
      </div>

      <DashboardPostHogCard configured={configured} projectId={projectId} />
    </div>
  )
}
