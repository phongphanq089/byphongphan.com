import { queryOptions, useQuery } from "@tanstack/react-query"

import {
  getDashboardOverviewFn,
  getDashboardRealtimeFn,
} from "@/server/dashboard"

import type { DashboardQueryInput } from "./types"

export const dashboardQueryKeys = {
  all: ["admin", "dashboard"] as const,
  overview: (input: DashboardQueryInput) =>
    [...dashboardQueryKeys.all, "overview", input] as const,
  realtime: () => [...dashboardQueryKeys.all, "realtime"] as const,
}

export function dashboardOverviewQueryOptions(input: DashboardQueryInput) {
  return queryOptions({
    queryKey: dashboardQueryKeys.overview(input),
    queryFn: () => getDashboardOverviewFn({ data: input }),
    staleTime: 60_000,
    placeholderData: (prev) => prev,
  })
}

export function useDashboardOverviewQuery(input: DashboardQueryInput) {
  return useQuery(dashboardOverviewQueryOptions(input))
}

export function useDashboardRealtimeQuery() {
  return useQuery({
    queryKey: dashboardQueryKeys.realtime(),
    queryFn: () => getDashboardRealtimeFn(),
    refetchInterval: 120_000,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })
}
