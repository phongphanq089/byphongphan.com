import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

import { DASHBOARD_MOCK_DATA } from "@/admin/features/dashboard/mock-data"
import type {
  DashboardDataset,
  DashboardRange,
  EngagementSeriesPoint,
  TopPageItem,
  TrafficSeriesPoint,
  TrafficSourceItem,
} from "@/admin/features/dashboard/types"

import { requireAdminSessionFn } from "./auth"

const dashboardQuerySchema = z.object({
  range: z.enum(["7d", "30d", "90d"]).default("7d"),
})

export interface DashboardOverviewResponse {
  configured: boolean
  projectId: string | null
  dataset: DashboardDataset
}

const SOURCE_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#64748b"]

function getRangeDays(range: DashboardRange): number {
  switch (range) {
    case "30d":
      return 30
    case "90d":
      return 90
    case "7d":
    default:
      return 7
  }
}

function formatDelta(current: number, previous: number): string {
  if (previous <= 0) {
    return current > 0 ? "+100%" : "0%"
  }
  const pct = ((current - previous) / previous) * 100
  const sign = pct >= 0 ? "+" : ""
  return `${sign}${pct.toFixed(1)}%`
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0s"
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs}s`
}

function formatDayLabel(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return isoDay
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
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

export const getDashboardOverviewFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => dashboardQuerySchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<DashboardOverviewResponse> => {
    await requireAdminSessionFn()

    const config = getPostHogQueryConfig()
    if (!config) {
      return {
        configured: false,
        projectId: null,
        dataset: DASHBOARD_MOCK_DATA[data.range],
      }
    }

    const days = getRangeDays(data.range)
    const { apiKey, projectId, host } = config

    const [kpiRows, sessionRows, seriesRows, sourceRows, pageRows] =
      await Promise.all([
        runHogQLQuery(
          host,
          projectId,
          apiKey,
          `
          SELECT
            uniqIf(distinct_id, timestamp >= now() - INTERVAL ${days} DAY) AS curr_visitors,
            uniqIf(distinct_id, timestamp >= now() - INTERVAL ${days * 2} DAY AND timestamp < now() - INTERVAL ${days} DAY) AS prev_visitors,
            countIf(event = '$pageview' AND timestamp >= now() - INTERVAL ${days} DAY) AS curr_pageviews,
            countIf(event = '$pageview' AND timestamp >= now() - INTERVAL ${days * 2} DAY AND timestamp < now() - INTERVAL ${days} DAY) AS prev_pageviews,
            countIf(event IN ('registry_install', 'registry_copy', 'code_copy', 'component_name_copied', 'hook_name_copied') AND timestamp >= now() - INTERVAL ${days} DAY) AS curr_registry,
            countIf(event IN ('registry_install', 'registry_copy', 'code_copy', 'component_name_copied', 'hook_name_copied') AND timestamp >= now() - INTERVAL ${days * 2} DAY AND timestamp < now() - INTERVAL ${days} DAY) AS prev_registry
          FROM events
          WHERE timestamp >= now() - INTERVAL ${days * 2} DAY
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
            WHERE timestamp >= now() - INTERVAL ${days} DAY
              AND properties.$session_id IS NOT NULL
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
            toString(toDate(timestamp)) AS day,
            uniq(distinct_id) AS visitors,
            countIf(event = '$pageview') AS pageviews,
            countIf(event = '$pageview' AND properties.$pathname LIKE '/blog/%') AS blog_reads,
            countIf(event IN ('registry_install', 'registry_copy', 'code_copy', 'component_name_copied', 'hook_name_copied')) AS registry_copies,
            countIf(event = '$pageview' AND (properties.$pathname = '/resources' OR properties.$pathname LIKE '/resources/%')) AS resource_views
          FROM events
          WHERE timestamp >= now() - INTERVAL ${days} DAY
          GROUP BY day
          ORDER BY day ASC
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
            AND timestamp >= now() - INTERVAL ${days} DAY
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
            AND timestamp >= now() - INTERVAL ${days} DAY
          GROUP BY path
          ORDER BY views DESC
          LIMIT 6
          `
        ),
      ])

    const kpi = kpiRows[0] ?? [0, 0, 0, 0, 0, 0]
    const visitors = Number(kpi[0] ?? 0)
    const prevVisitors = Number(kpi[1] ?? 0)
    const pageviews = Number(kpi[2] ?? 0)
    const prevPageviews = Number(kpi[3] ?? 0)
    const registryInstalls = Number(kpi[4] ?? 0)
    const prevRegistry = Number(kpi[5] ?? 0)

    const sess = sessionRows[0] ?? [0, 0]
    const bounceRateNum = Number(sess[0] ?? 0)
    const avgDurNum = Number(sess[1] ?? 0)

    const traffic: TrafficSeriesPoint[] = seriesRows.map((row) => ({
      label: formatDayLabel(String(row[0] ?? "")),
      visitors: Number(row[1] ?? 0),
      pageviews: Number(row[2] ?? 0),
    }))

    const engagement: EngagementSeriesPoint[] = seriesRows.map((row) => ({
      label: formatDayLabel(String(row[0] ?? "")),
      blogReads: Number(row[3] ?? 0),
      registryCopies: Number(row[4] ?? 0),
      resourceViews: Number(row[5] ?? 0),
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

    return {
      configured: true,
      projectId,
      dataset: {
        kpis: {
          visitors,
          visitorsDelta: formatDelta(visitors, prevVisitors),
          pageviews,
          pageviewsDelta: formatDelta(pageviews, prevPageviews),
          bounceRate: `${bounceRateNum.toFixed(1)}%`,
          avgDuration: formatDuration(avgDurNum),
          registryInstalls,
          registryDelta: formatDelta(registryInstalls, prevRegistry),
        },
        traffic,
        engagement,
        sources,
        topPages,
      },
    }
  })
