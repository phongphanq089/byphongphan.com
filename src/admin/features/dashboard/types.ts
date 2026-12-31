export type DashboardRange = "24h" | "7d" | "30d" | "90d" | "all" | "custom"

export type DashboardMetricKey =
  "views" | "visitors" | "time" | "clicks" | "shares" | "registry"

export interface DashboardFilters {
  path?: string
  source?: string
  country?: string
  device?: string
  date?: string
}

export interface DashboardQueryInput {
  range: DashboardRange
  from?: string
  to?: string
  filters?: DashboardFilters
}

export interface MetricDelta {
  value: number
  previous: number
  deltaPct: number | null
  isNew: boolean
  formattedDelta: string
}

export interface MetricSummaryStrip {
  today: number
  last7d: number
  allTime: number
  dailyAvg: number
}

export interface DashboardKpiSummary {
  visitors: number
  visitorsDelta: string
  visitorsMeta: MetricDelta
  pageviews: number
  pageviewsDelta: string
  pageviewsMeta: MetricDelta
  avgDuration: string
  avgDurationSec: number
  avgDurationMeta: MetricDelta
  clicks: number
  clicksMeta: MetricDelta
  bounceRate: string
  bounceRateNum: number
  bounceRateMeta: MetricDelta
  shares: number
  sharesMeta: MetricDelta
  registryInstalls: number
  registryDelta: string
  registryMeta: MetricDelta
  summaries: Record<DashboardMetricKey, MetricSummaryStrip>
}

export interface TrafficSeriesPoint {
  key: string
  label: string
  visitors: number
  pageviews: number
  avgTimeSec: number
  clicks: number
  shares: number
  registry: number
  prevVisitors: number
  prevPageviews: number
  prevAvgTimeSec: number
  prevClicks: number
  prevShares: number
  prevRegistry: number
}

export interface EngagementSeriesPoint {
  label: string
  blogReads: number
  registryCopies: number
  resourceViews: number
}

export interface TrafficSourceItem {
  name: string
  value: number
  color: string
}

export interface TopPageItem {
  path: string
  title: string
  views: number
  visitors: number
  bounceRate: string
}

export interface BreakdownItem {
  name: string
  code?: string
  value: number
  visitors: number
  sharePct: number
}

export interface RegistryEventItem {
  event: string
  label: string
  count: number
  sharePct: number
}

export interface DashboardBreakdown {
  countries: BreakdownItem[]
  devices: BreakdownItem[]
  browsers: BreakdownItem[]
  registryEvents: RegistryEventItem[]
}

export interface DashboardRealtimeResponse {
  configured: boolean
  activeVisitors: number
  activePages: {
    path: string
    title: string
    visitors: number
  }[]
  updatedAt: string
}

export interface DashboardDataset {
  kpis: DashboardKpiSummary
  traffic: TrafficSeriesPoint[]
  engagement: EngagementSeriesPoint[]
  sources: TrafficSourceItem[]
  topPages: TopPageItem[]
  breakdown: DashboardBreakdown
}
