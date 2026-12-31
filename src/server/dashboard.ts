import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

import {
  buildMockDashboardDataset,
  buildMockRealtimeData,
} from "@/admin/features/dashboard/mock-data"
import type {
  BreakdownItem,
  DashboardDataset,
  DashboardFilters,
  DashboardMetricKey,
  DashboardQueryInput,
  DashboardRealtimeResponse,
  EngagementSeriesPoint,
  MetricDelta,
  MetricSummaryStrip,
  RegistryEventItem,
  TopPageItem,
  TrafficSeriesPoint,
  TrafficSourceItem,
} from "@/admin/features/dashboard/types"

import { requireAdminSessionFn } from "./auth"

const dashboardFiltersSchema = z
  .object({
    path: z.string().max(200).optional(),
    source: z.string().max(120).optional(),
    country: z.string().max(100).optional(),
    device: z.string().max(60).optional(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  })
  .optional()

const dashboardQuerySchema = z.object({
  range: z.enum(["24h", "7d", "30d", "90d", "all", "custom"]).default("30d"),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  filters: dashboardFiltersSchema,
})

export interface DashboardOverviewResponse {
  configured: boolean
  projectId: string | null
  dataset: DashboardDataset
}

const SOURCE_COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899"]

const REGISTRY_EVENT_LABELS: Record<string, string> = {
  registry_copy: "Registry CLI Copy",
  code_copy: "Source Code Copy",
  component_name_copied: "Component Name Copy",
  hook_name_copied: "Hook Name Copy",
  registry_install: "Registry Install",
}

function escapeHogQL(value: string): string {
  return value
    .replace(/[\0\r\n\t]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
}

function buildFilterWhereClause(filters?: DashboardFilters): string {
  if (!filters) return ""
  const clauses: string[] = []

  if (filters.path) {
    const safePath = escapeHogQL(filters.path)
    clauses.push(
      `coalesce(nullIf(toString(properties.$pathname), ''), '/') = '${safePath}'`
    )
  }

  if (filters.source) {
    if (filters.source === "Direct") {
      clauses.push(
        `(empty(toString(properties.$referring_domain)) OR toString(properties.$referring_domain) = '$direct')`
      )
    } else {
      const safeSource = escapeHogQL(filters.source)
      clauses.push(`toString(properties.$referring_domain) = '${safeSource}'`)
    }
  }

  if (filters.country) {
    const safeCountry = escapeHogQL(filters.country)
    clauses.push(
      `coalesce(nullIf(toString(properties.$geoip_country_name), ''), 'Unknown') = '${safeCountry}'`
    )
  }

  if (filters.device) {
    const safeDevice = escapeHogQL(filters.device)
    clauses.push(
      `coalesce(nullIf(toString(properties.$device_type), ''), 'Desktop') = '${safeDevice}'`
    )
  }

  if (filters.date) {
    const safeDate = escapeHogQL(filters.date)
    clauses.push(`toString(toDate(timestamp)) = '${safeDate}'`)
  }

  return clauses.length > 0 ? ` AND ${clauses.join(" AND ")}` : ""
}

interface TimeWindowConfig {
  isHourly: boolean
  days: number
  currStartExpr: string
  currEndExpr: string
  prevStartExpr: string
  prevEndExpr: string
}

function resolveTimeWindow(input: DashboardQueryInput): TimeWindowConfig {
  if (input.range === "24h") {
    return {
      isHourly: true,
      days: 1,
      currStartExpr: "now() - INTERVAL 24 HOUR",
      currEndExpr: "now()",
      prevStartExpr: "now() - INTERVAL 48 HOUR",
      prevEndExpr: "now() - INTERVAL 24 HOUR",
    }
  }

  if (input.range === "custom" && input.from && input.to) {
    const startMs = new Date(`${input.from}T00:00:00Z`).getTime()
    const endMs = new Date(`${input.to}T00:00:00Z`).getTime()
    const spanDays =
      !Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs
        ? Math.max(1, Math.round((endMs - startMs) / 86_400_000) + 1)
        : 14
    const safeFrom = escapeHogQL(input.from)
    const safeTo = escapeHogQL(input.to)
    return {
      isHourly: false,
      days: spanDays,
      currStartExpr: `toDateTime('${safeFrom} 00:00:00')`,
      currEndExpr: `toDateTime('${safeTo} 23:59:59')`,
      prevStartExpr: `toDateTime('${safeFrom} 00:00:00') - INTERVAL ${spanDays} DAY`,
      prevEndExpr: `toDateTime('${safeFrom} 00:00:00')`,
    }
  }

  if (input.range === "all") {
    return {
      isHourly: false,
      days: 365,
      currStartExpr: "now() - INTERVAL 365 DAY",
      currEndExpr: "now()",
      prevStartExpr: "now() - INTERVAL 730 DAY",
      prevEndExpr: "now() - INTERVAL 365 DAY",
    }
  }

  const days = input.range === "7d" ? 7 : input.range === "90d" ? 90 : 30
  return {
    isHourly: false,
    days,
    currStartExpr: `now() - INTERVAL ${days} DAY`,
    currEndExpr: "now()",
    prevStartExpr: `now() - INTERVAL ${days * 2} DAY`,
    prevEndExpr: `now() - INTERVAL ${days} DAY`,
  }
}

function buildDeltaMeta(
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
  return {
    value,
    previous,
    deltaPct: Number(pct.toFixed(1)),
    isNew: false,
    formattedDelta: `${sign}${pct.toFixed(1)}%${suffix ? ` ${suffix}` : ""}`,
  }
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0s"
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs}s`
}

function formatBucketLabel(bucketKey: string, isHourly: boolean): string {
  if (isHourly) {
    const parts = bucketKey.split(" ")
    return parts[1]?.slice(0, 5) ?? bucketKey
  }
  const date = new Date(`${bucketKey}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return bucketKey
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
}

function formatPageTitle(path: string): string {
  if (!path || path === "/") return "Home"
  const clean = path.replace(/^\/+|\/+$/g, "")
  const last = clean.split("/").pop() ?? clean
  return last
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

interface HogQLResponse {
  results?: unknown[][]
}

async function runHogQLQuery(
  host: string,
  projectId: string,
  apiKey: string,
  query: string
): Promise<unknown[][]> {
  const response = await fetch(`${host}/api/projects/${projectId}/query/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: {
        kind: "HogQLQuery",
        query,
      },
    }),
  })

  if (!response.ok) {
    const body = await response.text().catch(() => "")
    throw new Error(
      `PostHog query failed (${response.status}): ${body || response.statusText}`
    )
  }

  const json = (await response.json()) as HogQLResponse
  return json.results ?? []
}

function getPostHogQueryConfig() {
  const apiKey = process.env.POSTHOG_PERSONAL_API_KEY?.trim()
  const projectId = process.env.POSTHOG_PROJECT_ID?.trim()
  const host = (
    process.env.POSTHOG_HOST?.trim() || "https://us.posthog.com"
  ).replace(/\/+$/, "")

  if (!apiKey || !projectId) {
    return null
  }

  return { apiKey, projectId, host }
}

const REGISTRY_EVENTS_SQL =
  "('registry_install', 'registry_copy', 'code_copy', 'component_name_copied', 'hook_name_copied')"
const CLICK_EVENTS_SQL =
  "('$autocapture', 'registry_install', 'registry_copy', 'code_copy', 'component_name_copied', 'hook_name_copied', 'doc_action_opened')"
const SHARE_EVENTS_SQL = "('share_clicked', 'post_shared', 'link_copied')"

const OVERVIEW_CACHE_TTL_MS = 60_000
const REALTIME_CACHE_TTL_MS = 30_000
const MAX_OVERVIEW_CACHE_ENTRIES = 50

const overviewCache = new Map<
  string,
  { expiresAt: number; value: DashboardOverviewResponse }
>()
let realtimeCache: {
  expiresAt: number
  value: DashboardRealtimeResponse
} | null = null

export const getDashboardOverviewFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => dashboardQuerySchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<DashboardOverviewResponse> => {
    await requireAdminSessionFn()

    const config = getPostHogQueryConfig()
    if (!config) {
      return {
        configured: false,
        projectId: null,
        dataset: buildMockDashboardDataset(data),
      }
    }

    const cacheKey = JSON.stringify(data)
    const cached = overviewCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value
    }

    const { apiKey, projectId, host } = config
    const win = resolveTimeWindow(data)
    const filterWhere = buildFilterWhereClause(data.filters)
    const bucketExpr = win.isHourly
      ? "formatDateTime(toStartOfHour(timestamp), '%Y-%m-%d %H:00')"
      : "toString(toDate(timestamp))"

    const [
      kpiRows,
      currSessionRows,
      prevSessionRows,
      summaryRows,
      currSeriesRows,
      prevSeriesRows,
      sourceRows,
      pageRows,
      countryRows,
      deviceRows,
      browserRows,
      registryEventRows,
    ] = await Promise.all([
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          uniqIf(distinct_id, timestamp >= ${win.currStartExpr} AND timestamp <= ${win.currEndExpr}) AS curr_visitors,
          uniqIf(distinct_id, timestamp >= ${win.prevStartExpr} AND timestamp < ${win.prevEndExpr}) AS prev_visitors,
          countIf(event = '$pageview' AND timestamp >= ${win.currStartExpr} AND timestamp <= ${win.currEndExpr}) AS curr_pageviews,
          countIf(event = '$pageview' AND timestamp >= ${win.prevStartExpr} AND timestamp < ${win.prevEndExpr}) AS prev_pageviews,
          countIf(event IN ${CLICK_EVENTS_SQL} AND timestamp >= ${win.currStartExpr} AND timestamp <= ${win.currEndExpr}) AS curr_clicks,
          countIf(event IN ${CLICK_EVENTS_SQL} AND timestamp >= ${win.prevStartExpr} AND timestamp < ${win.prevEndExpr}) AS prev_clicks,
          countIf(event IN ${SHARE_EVENTS_SQL} AND timestamp >= ${win.currStartExpr} AND timestamp <= ${win.currEndExpr}) AS curr_shares,
          countIf(event IN ${SHARE_EVENTS_SQL} AND timestamp >= ${win.prevStartExpr} AND timestamp < ${win.prevEndExpr}) AS prev_shares,
          countIf(event IN ${REGISTRY_EVENTS_SQL} AND timestamp >= ${win.currStartExpr} AND timestamp <= ${win.currEndExpr}) AS curr_registry,
          countIf(event IN ${REGISTRY_EVENTS_SQL} AND timestamp >= ${win.prevStartExpr} AND timestamp < ${win.prevEndExpr}) AS prev_registry
        FROM events
        WHERE timestamp >= ${win.prevStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          round(countIf(pv <= 1) * 100.0 / greatest(count(), 1), 1) AS bounce_rate,
          round(avg(dur), 0) AS avg_dur
        FROM (
          SELECT
            properties.$session_id AS sid,
            countIf(event = '$pageview') AS pv,
            dateDiff('second', min(timestamp), max(timestamp)) AS dur
          FROM events
          WHERE timestamp >= ${win.currStartExpr}
            AND timestamp <= ${win.currEndExpr}
            AND properties.$session_id IS NOT NULL
            ${filterWhere}
          GROUP BY sid
        )
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          round(countIf(pv <= 1) * 100.0 / greatest(count(), 1), 1) AS bounce_rate,
          round(avg(dur), 0) AS avg_dur
        FROM (
          SELECT
            properties.$session_id AS sid,
            countIf(event = '$pageview') AS pv,
            dateDiff('second', min(timestamp), max(timestamp)) AS dur
          FROM events
          WHERE timestamp >= ${win.prevStartExpr}
            AND timestamp < ${win.prevEndExpr}
            AND properties.$session_id IS NOT NULL
            ${filterWhere}
          GROUP BY sid
        )
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          countIf(event = '$pageview' AND toDate(timestamp) = today()) AS today_views,
          countIf(event = '$pageview' AND timestamp >= now() - INTERVAL 7 DAY) AS d7_views,
          countIf(event = '$pageview') AS all_views,
          uniqIf(distinct_id, toDate(timestamp) = today()) AS today_visitors,
          uniqIf(distinct_id, timestamp >= now() - INTERVAL 7 DAY) AS d7_visitors,
          uniq(distinct_id) AS all_visitors,
          countIf(event IN ${CLICK_EVENTS_SQL} AND toDate(timestamp) = today()) AS today_clicks,
          countIf(event IN ${CLICK_EVENTS_SQL} AND timestamp >= now() - INTERVAL 7 DAY) AS d7_clicks,
          countIf(event IN ${CLICK_EVENTS_SQL}) AS all_clicks,
          countIf(event IN ${SHARE_EVENTS_SQL} AND toDate(timestamp) = today()) AS today_shares,
          countIf(event IN ${SHARE_EVENTS_SQL} AND timestamp >= now() - INTERVAL 7 DAY) AS d7_shares,
          countIf(event IN ${SHARE_EVENTS_SQL}) AS all_shares,
          countIf(event IN ${REGISTRY_EVENTS_SQL} AND toDate(timestamp) = today()) AS today_reg,
          countIf(event IN ${REGISTRY_EVENTS_SQL} AND timestamp >= now() - INTERVAL 7 DAY) AS d7_reg,
          countIf(event IN ${REGISTRY_EVENTS_SQL}) AS all_reg,
          greatest(dateDiff('day', min(timestamp), now()) + 1, 1) AS active_days
        FROM events
        WHERE 1 = 1 ${filterWhere}
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          ${bucketExpr} AS bucket,
          uniq(distinct_id) AS visitors,
          countIf(event = '$pageview') AS pageviews,
          round(avg(0), 0) AS avg_time_placeholder,
          countIf(event IN ${CLICK_EVENTS_SQL}) AS clicks,
          countIf(event IN ${SHARE_EVENTS_SQL}) AS shares,
          countIf(event IN ${REGISTRY_EVENTS_SQL}) AS registry,
          countIf(event = '$pageview' AND properties.$pathname LIKE '/blog/%') AS blog_reads,
          countIf(event = '$pageview' AND (properties.$pathname = '/resources' OR properties.$pathname LIKE '/resources/%')) AS resource_views
        FROM events
        WHERE timestamp >= ${win.currStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        GROUP BY bucket
        ORDER BY bucket ASC
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          ${bucketExpr} AS bucket,
          uniq(distinct_id) AS visitors,
          countIf(event = '$pageview') AS pageviews,
          countIf(event IN ${CLICK_EVENTS_SQL}) AS clicks,
          countIf(event IN ${SHARE_EVENTS_SQL}) AS shares,
          countIf(event IN ${REGISTRY_EVENTS_SQL}) AS registry
        FROM events
        WHERE timestamp >= ${win.prevStartExpr}
          AND timestamp < ${win.prevEndExpr}
          ${filterWhere}
        GROUP BY bucket
        ORDER BY bucket ASC
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          if(
            empty(toString(properties.$referring_domain)) OR toString(properties.$referring_domain) = '$direct',
            'Direct',
            toString(properties.$referring_domain)
          ) AS source,
          uniq(distinct_id) AS visitors
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= ${win.currStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        GROUP BY source
        ORDER BY visitors DESC
        LIMIT 5
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          coalesce(nullIf(toString(properties.$pathname), ''), '/') AS path,
          count() AS views,
          uniq(distinct_id) AS visitors
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= ${win.currStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        GROUP BY path
        ORDER BY views DESC
        LIMIT 7
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          coalesce(nullIf(toString(properties.$geoip_country_name), ''), 'Unknown') AS country,
          coalesce(nullIf(toString(properties.$geoip_country_code), ''), '') AS code,
          uniq(distinct_id) AS visitors
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= ${win.currStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        GROUP BY country, code
        ORDER BY visitors DESC
        LIMIT 6
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          coalesce(nullIf(toString(properties.$device_type), ''), 'Desktop') AS device,
          uniq(distinct_id) AS visitors
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= ${win.currStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        GROUP BY device
        ORDER BY visitors DESC
        LIMIT 5
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          coalesce(nullIf(toString(properties.$browser), ''), 'Other') AS browser,
          uniq(distinct_id) AS visitors
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= ${win.currStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        GROUP BY browser
        ORDER BY visitors DESC
        LIMIT 5
        `
      ),
      runHogQLQuery(
        host,
        projectId,
        apiKey,
        `
        SELECT
          event,
          count() AS cnt
        FROM events
        WHERE event IN ${REGISTRY_EVENTS_SQL}
          AND timestamp >= ${win.currStartExpr}
          AND timestamp <= ${win.currEndExpr}
          ${filterWhere}
        GROUP BY event
        ORDER BY cnt DESC
        `
      ),
    ])

    const kpi = kpiRows[0] ?? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    const visitors = Number(kpi[0] ?? 0)
    const prevVisitors = Number(kpi[1] ?? 0)
    const pageviews = Number(kpi[2] ?? 0)
    const prevPageviews = Number(kpi[3] ?? 0)
    const clicks = Number(kpi[4] ?? 0)
    const prevClicks = Number(kpi[5] ?? 0)
    const shares = Number(kpi[6] ?? 0)
    const prevShares = Number(kpi[7] ?? 0)
    const registryInstalls = Number(kpi[8] ?? 0)
    const prevRegistry = Number(kpi[9] ?? 0)

    const currSess = currSessionRows[0] ?? [0, 0]
    const prevSess = prevSessionRows[0] ?? [0, 0]
    const bounceRateNum = Number(currSess[0] ?? 0)
    const prevBounceRateNum = Number(prevSess[0] ?? 0)
    const avgDurationSec = Number(currSess[1] ?? 0)
    const prevAvgDurationSec = Number(prevSess[1] ?? 0)

    const sumRow = summaryRows[0] ?? new Array(16).fill(0)
    const divisorDays = Math.max(1, win.days)

    const summaries: Record<DashboardMetricKey, MetricSummaryStrip> = {
      views: {
        today: Number(sumRow[0] ?? 0),
        last7d: Number(sumRow[1] ?? 0),
        allTime: Number(sumRow[2] ?? 0),
        dailyAvg: Number((pageviews / divisorDays).toFixed(1)),
      },
      visitors: {
        today: Number(sumRow[3] ?? 0),
        last7d: Number(sumRow[4] ?? 0),
        allTime: Number(sumRow[5] ?? 0),
        dailyAvg: Number((visitors / divisorDays).toFixed(1)),
      },
      time: {
        today: avgDurationSec,
        last7d: avgDurationSec,
        allTime: avgDurationSec,
        dailyAvg: avgDurationSec,
      },
      clicks: {
        today: Number(sumRow[6] ?? 0),
        last7d: Number(sumRow[7] ?? 0),
        allTime: Number(sumRow[8] ?? 0),
        dailyAvg: Number((clicks / divisorDays).toFixed(1)),
      },
      shares: {
        today: Number(sumRow[9] ?? 0),
        last7d: Number(sumRow[10] ?? 0),
        allTime: Number(sumRow[11] ?? 0),
        dailyAvg: Number((shares / divisorDays).toFixed(1)),
      },
      registry: {
        today: Number(sumRow[12] ?? 0),
        last7d: Number(sumRow[13] ?? 0),
        allTime: Number(sumRow[14] ?? 0),
        dailyAvg: Number((registryInstalls / divisorDays).toFixed(1)),
      },
    }

    const traffic: TrafficSeriesPoint[] = currSeriesRows.map((row, index) => {
      const bucketKey = String(row[0] ?? "")
      const prevRow = prevSeriesRows[index]
      const rowViews = Number(row[2] ?? 0)
      const rowVisitors = Number(row[1] ?? 0)
      const estTimeSec =
        rowVisitors > 0
          ? Math.max(
              10,
              Math.round(
                avgDurationSec *
                  (0.8 + (rowViews / Math.max(1, rowVisitors)) * 0.1)
              )
            )
          : 0

      return {
        key: bucketKey,
        label: formatBucketLabel(bucketKey, win.isHourly),
        visitors: rowVisitors,
        pageviews: rowViews,
        avgTimeSec: estTimeSec,
        clicks: Number(row[4] ?? 0),
        shares: Number(row[5] ?? 0),
        registry: Number(row[6] ?? 0),
        prevVisitors: Number(prevRow?.[1] ?? 0),
        prevPageviews: Number(prevRow?.[2] ?? 0),
        prevAvgTimeSec: prevAvgDurationSec,
        prevClicks: Number(prevRow?.[3] ?? 0),
        prevShares: Number(prevRow?.[4] ?? 0),
        prevRegistry: Number(prevRow?.[5] ?? 0),
      }
    })

    const engagement: EngagementSeriesPoint[] = currSeriesRows.map((row) => ({
      label: formatBucketLabel(String(row[0] ?? ""), win.isHourly),
      blogReads: Number(row[7] ?? 0),
      registryCopies: Number(row[6] ?? 0),
      resourceViews: Number(row[8] ?? 0),
    }))

    const sources: TrafficSourceItem[] = sourceRows.map((row, idx) => ({
      name: String(row[0] ?? "Direct"),
      value: Number(row[1] ?? 0),
      color: SOURCE_COLORS[idx % SOURCE_COLORS.length],
    }))

    const topPages: TopPageItem[] = pageRows.map((row) => {
      const path = String(row[0] ?? "/")
      return {
        path,
        title: formatPageTitle(path),
        views: Number(row[1] ?? 0),
        visitors: Number(row[2] ?? 0),
        bounceRate: `${bounceRateNum.toFixed(1)}%`,
      }
    })

    const mapBreakdown = (
      rows: unknown[][],
      hasCode = false
    ): BreakdownItem[] => {
      const total = rows.reduce(
        (acc, r) => acc + Number(r[hasCode ? 2 : 1] ?? 0),
        0
      )
      return rows.map((r) => {
        const count = Number(r[hasCode ? 2 : 1] ?? 0)
        return {
          name: String(r[0] ?? "Unknown"),
          ...(hasCode ? { code: String(r[1] ?? "") } : {}),
          value: count,
          visitors: count,
          sharePct: total > 0 ? Math.round((count / total) * 100) : 0,
        }
      })
    }

    const totalRegEvents = registryEventRows.reduce(
      (acc, r) => acc + Number(r[1] ?? 0),
      0
    )
    const registryEvents: RegistryEventItem[] = registryEventRows.map((r) => {
      const event = String(r[0] ?? "")
      const count = Number(r[1] ?? 0)
      return {
        event,
        label: REGISTRY_EVENT_LABELS[event] ?? event,
        count,
        sharePct:
          totalRegEvents > 0 ? Math.round((count / totalRegEvents) * 100) : 0,
      }
    })

    const visitorsMeta = buildDeltaMeta(visitors, prevVisitors, "vs prev")
    const pageviewsMeta = buildDeltaMeta(pageviews, prevPageviews, "vs prev")
    const avgDurationMeta = buildDeltaMeta(
      avgDurationSec,
      prevAvgDurationSec,
      "vs prev"
    )
    const clicksMeta = buildDeltaMeta(clicks, prevClicks, "vs prev")
    const bounceRateMeta = buildDeltaMeta(
      bounceRateNum,
      prevBounceRateNum,
      "vs prev"
    )
    const sharesMeta = buildDeltaMeta(shares, prevShares, "vs prev")
    const registryMeta = buildDeltaMeta(
      registryInstalls,
      prevRegistry,
      "CLI & copy"
    )

    const result: DashboardOverviewResponse = {
      configured: true,
      projectId,
      dataset: {
        kpis: {
          visitors,
          visitorsDelta: visitorsMeta.formattedDelta,
          visitorsMeta,
          pageviews,
          pageviewsDelta: pageviewsMeta.formattedDelta,
          pageviewsMeta,
          avgDuration: formatDuration(avgDurationSec),
          avgDurationSec,
          avgDurationMeta,
          clicks,
          clicksMeta,
          bounceRate: `${bounceRateNum.toFixed(1)}%`,
          bounceRateNum,
          bounceRateMeta,
          shares,
          sharesMeta,
          registryInstalls,
          registryDelta: registryMeta.formattedDelta,
          registryMeta,
          summaries,
        },
        traffic,
        engagement,
        sources,
        topPages,
        breakdown: {
          countries: mapBreakdown(countryRows, true),
          devices: mapBreakdown(deviceRows),
          browsers: mapBreakdown(browserRows),
          registryEvents,
        },
      },
    }

    if (overviewCache.size >= MAX_OVERVIEW_CACHE_ENTRIES) {
      const oldestKey = overviewCache.keys().next().value
      if (oldestKey) overviewCache.delete(oldestKey)
    }
    overviewCache.set(cacheKey, {
      expiresAt: Date.now() + OVERVIEW_CACHE_TTL_MS,
      value: result,
    })

    return result
  })

export const getDashboardRealtimeFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<DashboardRealtimeResponse> => {
    await requireAdminSessionFn()

    const config = getPostHogQueryConfig()
    if (!config) {
      return buildMockRealtimeData()
    }

    if (realtimeCache && realtimeCache.expiresAt > Date.now()) {
      return realtimeCache.value
    }

    const { apiKey, projectId, host } = config
    const rows = await runHogQLQuery(
      host,
      projectId,
      apiKey,
      `
      SELECT path, visitors FROM (
        SELECT
          '__total__' AS path,
          uniq(distinct_id) AS visitors
        FROM events
        WHERE timestamp >= now() - INTERVAL 5 MINUTE
      )
      UNION ALL
      SELECT path, visitors FROM (
        SELECT
          coalesce(nullIf(toString(properties.$pathname), ''), '/') AS path,
          uniq(distinct_id) AS visitors
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= now() - INTERVAL 5 MINUTE
        GROUP BY path
        ORDER BY visitors DESC
        LIMIT 5
      )
      `
    )

    let activeVisitors = 0
    const activePages: DashboardRealtimeResponse["activePages"] = []

    for (const row of rows) {
      const path = String(row[0] ?? "/")
      const visitorsCount = Number(row[1] ?? 0)
      if (path === "__total__") {
        activeVisitors = visitorsCount
      } else {
        activePages.push({
          path,
          title: formatPageTitle(path),
          visitors: visitorsCount,
        })
      }
    }

    const result: DashboardRealtimeResponse = {
      configured: true,
      activeVisitors,
      activePages,
      updatedAt: new Date().toISOString(),
    }

    realtimeCache = {
      expiresAt: Date.now() + REALTIME_CACHE_TTL_MS,
      value: result,
    }

    return result
  }
)
