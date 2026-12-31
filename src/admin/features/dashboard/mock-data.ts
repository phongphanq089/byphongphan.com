import type {
  BreakdownItem,
  DashboardDataset,
  DashboardFilters,
  DashboardMetricKey,
  DashboardQueryInput,
  DashboardRange,
  DashboardRealtimeResponse,
  EngagementSeriesPoint,
  MetricDelta,
  MetricSummaryStrip,
  RegistryEventItem,
  TopPageItem,
  TrafficSeriesPoint,
  TrafficSourceItem,
} from "./types"

function computeDeltaMeta(
  value: number,
  previous: number,
  suffix = ""
): MetricDelta {
  if (previous <= 0) {
    const isNew = value > 0
    return {
      value,
      previous,
      deltaPct: null,
      isNew,
      formattedDelta: isNew ? "new" : "0%",
    }
  }
  const pct = ((value - previous) / previous) * 100
  const sign = pct >= 0 ? "+" : ""
  const formatted = `${sign}${pct.toFixed(1)}%${suffix ? ` ${suffix}` : ""}`
  return {
    value,
    previous,
    deltaPct: Number(pct.toFixed(1)),
    isNew: false,
    formattedDelta: formatted,
  }
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0s"
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs}s`
}

function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash)
}

function getFilterScale(filters?: DashboardFilters): number {
  if (!filters) return 1
  let scale = 1
  if (filters.path) scale *= 0.42
  if (filters.source) scale *= 0.38
  if (filters.country) scale *= 0.45
  if (filters.device) scale *= 0.62
  if (filters.date) scale *= 0.25
  const seed = hashString(JSON.stringify(filters))
  const jitter = 0.88 + (seed % 25) / 100
  return Math.max(0.08, Math.min(1, scale * jitter))
}

function resolvePointCount(input: DashboardQueryInput): number {
  switch (input.range) {
    case "24h":
      return 24
    case "7d":
      return 7
    case "30d":
      return 30
    case "90d":
      return 30
    case "all":
      return 30
    case "custom": {
      if (input.from && input.to) {
        const start = new Date(`${input.from}T00:00:00Z`).getTime()
        const end = new Date(`${input.to}T00:00:00Z`).getTime()
        if (!Number.isNaN(start) && !Number.isNaN(end) && end >= start) {
          const days = Math.max(
            2,
            Math.min(60, Math.round((end - start) / 86_400_000) + 1)
          )
          return days
        }
      }
      return 14
    }
    default:
      return 30
  }
}

function buildDateLabel(
  range: DashboardRange,
  index: number,
  total: number,
  customTo?: string
): { key: string; label: string } {
  const anchor =
    range === "custom" && customTo
      ? new Date(`${customTo}T00:00:00Z`)
      : new Date("2026-12-30T00:00:00Z")

  if (range === "24h") {
    const hour = index % 24
    const hh = String(hour).padStart(2, "0")
    const iso = anchor.toISOString().slice(0, 10)
    return {
      key: `${iso} ${hh}:00`,
      label: `${hh}:00`,
    }
  }

  const stepDays = range === "90d" ? 3 : range === "all" ? 5 : 1
  const offsetDays = (total - 1 - index) * stepDays
  const d = new Date(anchor.getTime() - offsetDays * 86_400_000)
  const key = d.toISOString().slice(0, 10)
  const label = d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
  return { key, label }
}

// Multi-peak organic shape resembling real launch/feature spikes
function curveWeight(t: number): number {
  const base = 0.08 + 0.14 * Math.sin(t * Math.PI * 3.1)
  const wave1 = 0.34 * Math.exp(-Math.pow((t - 0.15) / 0.055, 2))
  const wave2 = 0.25 * Math.exp(-Math.pow((t - 0.33) / 0.045, 2))
  const wave3 = 0.29 * Math.exp(-Math.pow((t - 0.44) / 0.05, 2))
  const peak1 = 0.96 * Math.exp(-Math.pow((t - 0.81) / 0.055, 2))
  const peak2 = 0.78 * Math.exp(-Math.pow((t - 0.92) / 0.036, 2))
  return Math.max(0.04, base + wave1 + wave2 + wave3 + peak1 + peak2)
}

export function buildMockDashboardDataset(
  input: DashboardQueryInput
): DashboardDataset {
  const count = resolvePointCount(input)
  const scale = getFilterScale(input.filters)
  const rangeMultiplier =
    input.range === "24h"
      ? 0.18
      : input.range === "7d"
        ? 0.7
        : input.range === "30d"
          ? 1
          : input.range === "90d"
            ? 2.8
            : input.range === "all"
              ? 4.2
              : 1.1

  const traffic: TrafficSeriesPoint[] = []
  const engagement: EngagementSeriesPoint[] = []

  let sumVisitors = 0
  let sumPrevVisitors = 0
  let sumPageviews = 0
  let sumPrevPageviews = 0
  let sumClicks = 0
  let sumPrevClicks = 0
  let sumShares = 0
  let sumPrevShares = 0
  let sumRegistry = 0
  let sumPrevRegistry = 0
  let sumTime = 0
  let sumPrevTime = 0

  for (let i = 0; i < count; i++) {
    const t = count <= 1 ? 0.5 : i / (count - 1)
    const w = curveWeight(t)
    const prevW = curveWeight((t + 0.18) % 1) * 0.76
    const { key, label } = buildDateLabel(input.range, i, count, input.to)

    const visitors = Math.max(
      1,
      Math.round(w * 128 * scale * (rangeMultiplier > 1 ? 2.1 : 1))
    )
    const pageviews = Math.max(
      visitors,
      Math.round(visitors * (3.2 + (i % 4) * 0.28))
    )
    const avgTimeSec = Math.max(18, Math.round(28 + w * 44 + (i % 5) * 3))
    const clicks = Math.max(2, Math.round(pageviews * (1.45 + (i % 3) * 0.22)))
    const shares = Math.max(0, Math.round(visitors * 0.14 + (i % 3)))
    const registry = Math.max(1, Math.round(visitors * 0.24 + (i % 4)))

    const prevVisitors = Math.max(1, Math.round(prevW * 112 * scale))
    const prevPageviews = Math.max(
      prevVisitors,
      Math.round(prevVisitors * (3.0 + (i % 3) * 0.25))
    )
    const prevAvgTimeSec = Math.max(15, Math.round(24 + prevW * 38))
    const prevClicks = Math.max(1, Math.round(prevPageviews * 1.35))
    const prevShares = Math.max(0, Math.round(prevVisitors * 0.1))
    const prevRegistry = Math.max(1, Math.round(prevVisitors * 0.19))

    sumVisitors += visitors
    sumPrevVisitors += prevVisitors
    sumPageviews += pageviews
    sumPrevPageviews += prevPageviews
    sumClicks += clicks
    sumPrevClicks += prevClicks
    sumShares += shares
    sumPrevShares += prevShares
    sumRegistry += registry
    sumPrevRegistry += prevRegistry
    sumTime += avgTimeSec
    sumPrevTime += prevAvgTimeSec

    traffic.push({
      key,
      label,
      visitors,
      pageviews,
      avgTimeSec,
      clicks,
      shares,
      registry,
      prevVisitors,
      prevPageviews,
      prevAvgTimeSec,
      prevClicks,
      prevShares,
      prevRegistry,
    })

    engagement.push({
      label,
      blogReads: Math.round(pageviews * 0.28),
      registryCopies: registry,
      resourceViews: Math.round(pageviews * 0.16),
    })
  }

  const avgDurationSec = Math.round(sumTime / Math.max(1, count))
  const prevAvgDurationSec = Math.round(sumPrevTime / Math.max(1, count))
  const bounceRateNum = Number((38 + (1 - scale) * 14).toFixed(1))
  const prevBounceRateNum = Number((bounceRateNum + 3.4).toFixed(1))

  const todayPoint = traffic[traffic.length - 1]
  const last7 = traffic.slice(-7)
  const sumLast7 = (pick: (p: TrafficSeriesPoint) => number) =>
    last7.reduce((acc, p) => acc + pick(p), 0)

  const summaries: Record<DashboardMetricKey, MetricSummaryStrip> = {
    views: {
      today: todayPoint?.pageviews ?? 0,
      last7d: sumLast7((p) => p.pageviews),
      allTime: Math.round(sumPageviews * 1.45),
      dailyAvg: Number((sumPageviews / Math.max(1, count)).toFixed(1)),
    },
    visitors: {
      today: todayPoint?.visitors ?? 0,
      last7d: sumLast7((p) => p.visitors),
      allTime: Math.round(sumVisitors * 1.42),
      dailyAvg: Number((sumVisitors / Math.max(1, count)).toFixed(1)),
    },
    time: {
      today: todayPoint?.avgTimeSec ?? avgDurationSec,
      last7d: Math.round(
        sumLast7((p) => p.avgTimeSec) / Math.max(1, last7.length)
      ),
      allTime: avgDurationSec,
      dailyAvg: avgDurationSec,
    },
    clicks: {
      today: todayPoint?.clicks ?? 0,
      last7d: sumLast7((p) => p.clicks),
      allTime: Math.round(sumClicks * 1.48),
      dailyAvg: Number((sumClicks / Math.max(1, count)).toFixed(1)),
    },
    shares: {
      today: todayPoint?.shares ?? 0,
      last7d: sumLast7((p) => p.shares),
      allTime: Math.round(sumShares * 1.6),
      dailyAvg: Number((sumShares / Math.max(1, count)).toFixed(1)),
    },
    registry: {
      today: todayPoint?.registry ?? 0,
      last7d: sumLast7((p) => p.registry),
      allTime: Math.round(sumRegistry * 1.52),
      dailyAvg: Number((sumRegistry / Math.max(1, count)).toFixed(1)),
    },
  }

  const sources: TrafficSourceItem[] = [
    {
      name: "GitHub",
      value: Math.max(1, Math.round(sumVisitors * 0.36)),
      color: "#3b82f6",
    },
    {
      name: "google.com",
      value: Math.max(1, Math.round(sumVisitors * 0.27)),
      color: "#10b981",
    },
    {
      name: "Direct",
      value: Math.max(1, Math.round(sumVisitors * 0.2)),
      color: "#8b5cf6",
    },
    {
      name: "x.com",
      value: Math.max(1, Math.round(sumVisitors * 0.11)),
      color: "#f59e0b",
    },
    {
      name: "linkedin.com",
      value: Math.max(1, Math.round(sumVisitors * 0.06)),
      color: "#ec4899",
    },
  ]

  const topPages: TopPageItem[] = [
    {
      path: "/",
      title: "Home & Portfolio",
      views: Math.max(1, Math.round(sumPageviews * 0.31)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.38)),
      bounceRate: "31.2%",
    },
    {
      path: "/ui",
      title: "UI Studio & Components",
      views: Math.max(1, Math.round(sumPageviews * 0.26)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.29)),
      bounceRate: "24.8%",
    },
    {
      path: "/blog",
      title: "Engineering Notes & Blog",
      views: Math.max(1, Math.round(sumPageviews * 0.19)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.2)),
      bounceRate: "36.4%",
    },
    {
      path: "/profile",
      title: "Author Profile",
      views: Math.max(1, Math.round(sumPageviews * 0.13)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.15)),
      bounceRate: "40.1%",
    },
    {
      path: "/resources",
      title: "Curated Resources",
      views: Math.max(1, Math.round(sumPageviews * 0.11)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.12)),
      bounceRate: "34.5%",
    },
  ]

  const countries: BreakdownItem[] = [
    {
      name: "Vietnam",
      code: "VN",
      value: Math.max(1, Math.round(sumVisitors * 0.34)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.34)),
      sharePct: 34,
    },
    {
      name: "United States",
      code: "US",
      value: Math.max(1, Math.round(sumVisitors * 0.26)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.26)),
      sharePct: 26,
    },
    {
      name: "Singapore",
      code: "SG",
      value: Math.max(1, Math.round(sumVisitors * 0.14)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.14)),
      sharePct: 14,
    },
    {
      name: "Japan",
      code: "JP",
      value: Math.max(1, Math.round(sumVisitors * 0.1)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.1)),
      sharePct: 10,
    },
    {
      name: "Germany",
      code: "DE",
      value: Math.max(1, Math.round(sumVisitors * 0.08)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.08)),
      sharePct: 8,
    },
  ]

  const devices: BreakdownItem[] = [
    {
      name: "Desktop",
      value: Math.max(1, Math.round(sumVisitors * 0.71)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.71)),
      sharePct: 71,
    },
    {
      name: "Mobile",
      value: Math.max(1, Math.round(sumVisitors * 0.25)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.25)),
      sharePct: 25,
    },
    {
      name: "Tablet",
      value: Math.max(1, Math.round(sumVisitors * 0.04)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.04)),
      sharePct: 4,
    },
  ]

  const browsers: BreakdownItem[] = [
    {
      name: "Chrome",
      value: Math.max(1, Math.round(sumVisitors * 0.62)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.62)),
      sharePct: 62,
    },
    {
      name: "Safari",
      value: Math.max(1, Math.round(sumVisitors * 0.21)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.21)),
      sharePct: 21,
    },
    {
      name: "Firefox",
      value: Math.max(1, Math.round(sumVisitors * 0.09)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.09)),
      sharePct: 9,
    },
    {
      name: "Edge",
      value: Math.max(1, Math.round(sumVisitors * 0.08)),
      visitors: Math.max(1, Math.round(sumVisitors * 0.08)),
      sharePct: 8,
    },
  ]

  const registryEvents: RegistryEventItem[] = [
    {
      event: "registry_copy",
      label: "Registry CLI Copy",
      count: Math.max(1, Math.round(sumRegistry * 0.44)),
      sharePct: 44,
    },
    {
      event: "code_copy",
      label: "Source Code Copy",
      count: Math.max(1, Math.round(sumRegistry * 0.27)),
      sharePct: 27,
    },
    {
      event: "component_name_copied",
      label: "Component Name Copy",
      count: Math.max(1, Math.round(sumRegistry * 0.16)),
      sharePct: 16,
    },
    {
      event: "hook_name_copied",
      label: "Hook Name Copy",
      count: Math.max(1, Math.round(sumRegistry * 0.08)),
      sharePct: 8,
    },
    {
      event: "registry_install",
      label: "Registry Install",
      count: Math.max(1, Math.round(sumRegistry * 0.05)),
      sharePct: 5,
    },
  ]

  const visitorsMeta = computeDeltaMeta(sumVisitors, sumPrevVisitors, "vs prev")
  const pageviewsMeta = computeDeltaMeta(
    sumPageviews,
    sumPrevPageviews,
    "vs prev"
  )
  const avgDurationMeta = computeDeltaMeta(
    avgDurationSec,
    prevAvgDurationSec,
    "vs prev"
  )
  const clicksMeta = computeDeltaMeta(sumClicks, sumPrevClicks, "vs prev")
  const bounceRateMeta = computeDeltaMeta(
    bounceRateNum,
    prevBounceRateNum,
    "vs prev"
  )
  const sharesMeta = computeDeltaMeta(sumShares, sumPrevShares, "vs prev")
  const registryMeta = computeDeltaMeta(
    sumRegistry,
    sumPrevRegistry,
    "CLI & copy"
  )

  return {
    kpis: {
      visitors: sumVisitors,
      visitorsDelta: visitorsMeta.formattedDelta,
      visitorsMeta,
      pageviews: sumPageviews,
      pageviewsDelta: pageviewsMeta.formattedDelta,
      pageviewsMeta,
      avgDuration: formatDuration(avgDurationSec),
      avgDurationSec,
      avgDurationMeta,
      clicks: sumClicks,
      clicksMeta,
      bounceRate: `${bounceRateNum.toFixed(1)}%`,
      bounceRateNum,
      bounceRateMeta,
      shares: sumShares,
      sharesMeta,
      registryInstalls: sumRegistry,
      registryDelta: registryMeta.formattedDelta,
      registryMeta,
      summaries,
    },
    traffic,
    engagement,
    sources,
    topPages,
    breakdown: {
      countries,
      devices,
      browsers,
      registryEvents,
    },
  }
}

export function buildMockRealtimeData(): DashboardRealtimeResponse {
  return {
    configured: false,
    activeVisitors: 6,
    activePages: [
      { path: "/ui", title: "UI Studio & Components", visitors: 3 },
      { path: "/", title: "Home & Portfolio", visitors: 2 },
      { path: "/blog", title: "Engineering Notes & Blog", visitors: 1 },
    ],
    updatedAt: new Date().toISOString(),
  }
}

export const DASHBOARD_MOCK_DATA: Record<
  "7d" | "30d" | "90d",
  DashboardDataset
> = {
  "7d": buildMockDashboardDataset({ range: "7d" }),
  "30d": buildMockDashboardDataset({ range: "30d" }),
  "90d": buildMockDashboardDataset({ range: "90d" }),
}
