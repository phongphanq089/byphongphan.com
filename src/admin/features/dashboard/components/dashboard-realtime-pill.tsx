import { ArrowUpRight, Radio } from "lucide-react"

import { Button } from "@/shared/ui/core/button"
import { Popover, PopoverPopup, PopoverTrigger } from "@/shared/ui/core/popover"

import { useDashboardRealtimeQuery } from "../use-dashboard"

interface DashboardRealtimePillProps {
  onSelectPath?: (path: string) => void
}

export function DashboardRealtimePill({
  onSelectPath,
}: DashboardRealtimePillProps) {
  const { data, isFetching, refetch } = useDashboardRealtimeQuery()
  const activeVisitors = data?.activeVisitors ?? 0
  const activePages = data?.activePages ?? []
  const updatedTime = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "just now"

  return (
    <Popover
      onOpenChange={(open) => {
        if (open) void refetch()
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-2 rounded-lg border-border/70 bg-muted/30 px-2.5 text-xs font-medium"
          />
        }
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        <span className="tabular-nums">{activeVisitors} live</span>
      </PopoverTrigger>

      <PopoverPopup align="end" className="w-72 p-0">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
            <div className="flex items-center gap-2">
              <Radio className="size-3.5 text-emerald-500" />
              <span className="text-xs font-semibold text-foreground">
                Active Visitors (5m)
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-emerald-500 tabular-nums">
              {activeVisitors} online
            </span>
          </div>

          {activePages.length > 0 ? (
            <div className="space-y-1">
              {activePages.map((page) => (
                <button
                  key={page.path}
                  type="button"
                  onClick={() => onSelectPath?.(page.path)}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-muted/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">
                      {page.title}
                    </p>
                    <p className="truncate font-mono text-[10px] text-muted-foreground">
                      {page.path}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-foreground tabular-nums">
                    {page.visitors}
                    <ArrowUpRight className="size-3 text-muted-foreground" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="py-2 text-center text-xs text-muted-foreground">
              No active pageviews in the last 5 minutes.
            </p>
          )}

          <div className="flex items-center justify-between border-t border-border/50 pt-2 text-[10px] text-muted-foreground">
            <span>{data?.configured ? "PostHog Live" : "Demo Realtime"}</span>
            <span>
              {isFetching ? "Refreshing..." : `Updated ${updatedTime}`}
            </span>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  )
}
