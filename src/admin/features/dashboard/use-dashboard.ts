import { queryOptions, useQuery } from "@tanstack/react-query"

import { getDashboardOverviewFn } from "@/server/dashboard"

import type { DashboardRange } from "./types"

export const dashboardQueryKeys = {
  all: ["admin", "dashboard"] as const,
  overview: (range: DashboardRange) =>
    [...dashboardQueryKeys.all, "overview", range] as const,
}

export function dashboardOverviewQueryOptions(range: DashboardRange) {
  return queryOptions({
    queryKey: dashboardQueryKeys.overview(range),
    queryFn: () => getDashboardOverviewFn({ data: { range } }),
    staleTime: 60_000,
  })
}

export function useDashboardOverviewQuery(range: DashboardRange) {
  return useQuery(dashboardOverviewQueryOptions(range))
}
