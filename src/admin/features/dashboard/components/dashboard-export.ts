import type {
  DashboardDataset,
  DashboardFilters,
  DashboardMetricKey,
  DashboardRange,
} from "../types"

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function escapeCsvCell(value: string | number): string {
  const str = String(value)
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportDashboardCsv(
  dataset: DashboardDataset,
  range: DashboardRange,
  metric: DashboardMetricKey,
  filters?: DashboardFilters
) {
  const headers = [
    "date",
    "label",
    "visitors",
    "pageviews",
    "avg_time_sec",
    "clicks",
    "shares",
    "registry",
    "prev_visitors",
    "prev_pageviews",
    "prev_clicks",
  ]

  const rows = dataset.traffic.map((point) =>
    [
      point.key,
      point.label,
      point.visitors,
      point.pageviews,
      point.avgTimeSec,
      point.clicks,
      point.shares,
      point.registry,
      point.prevVisitors,
      point.prevPageviews,
      point.prevClicks,
    ]
      .map(escapeCsvCell)
      .join(",")
  )

  const filterSuffix =
    filters && Object.values(filters).some(Boolean) ? "-filtered" : ""
  const filename = `analytics-${range}-${metric}${filterSuffix}.csv`
  const csv = [headers.join(","), ...rows].join("\n")
  triggerDownload(filename, csv, "text/csv;charset=utf-8;")
}

export function exportDashboardJson(
  dataset: DashboardDataset,
  range: DashboardRange,
  filters?: DashboardFilters
) {
  const payload = {
    exportedAt: new Date().toISOString(),
    range,
    filters: filters ?? {},
    ...dataset,
  }
  const filename = `analytics-${range}.json`
  triggerDownload(
    filename,
    JSON.stringify(payload, null, 2),
    "application/json;charset=utf-8;"
  )
}
