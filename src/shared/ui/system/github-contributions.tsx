import { format, parseISO } from "date-fns"
import { use, useCallback, useMemo, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"
import { Spinner } from "@/shared/ui/core/spinner"
import type { Activity } from "@/shared/ui/system/contribution-graph"
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "@/shared/ui/system/contribution-graph"

export type GitHubContributionsProps = {
  contributions: Promise<Activity[]>
  githubProfileUrl: string
  year?: number | string
  fullWidth?: boolean
  className?: string
}

interface HoveredCell {
  x: number
  y: number
  count: number
  date: string
}

function formatDateLabel(isoDate: string): string {
  const parts = isoDate.split("-")
  if (parts.length !== 3) return isoDate
  return `${parts[2]}.${parts[1]}.${parts[0]}`
}

export function GitHubContributions({
  contributions,
  githubProfileUrl,
  year,
  fullWidth = true,
  className,
}: GitHubContributionsProps) {
  const rawData = use(contributions)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<HoveredCell | null>(null)

  const data = useMemo(() => {
    if (!rawData || rawData.length === 0) return []

    // When viewing the rolling last year, ensure the calendar includes today
    if (!year || year === "last") {
      const todayStr = format(new Date(), "yyyy-MM-dd")
      const lastDate = rawData.at(-1)?.date

      if (lastDate && lastDate < todayStr) {
        return [
          ...rawData,
          {
            date: todayStr,
            count: 0,
            level: 0,
          },
        ]
      }
    }

    return rawData
  }, [rawData, year])

  const dateRangeLabel = useMemo(() => {
    if (data.length === 0) return null

    const firstDate = data[0]?.date
    const lastDate = data.at(-1)?.date

    if (!firstDate || !lastDate) return null

    const startFormatted = format(parseISO(firstDate), "dd.MM.yyyy")
    const endFormatted = format(parseISO(lastDate), "dd.MM.yyyy")

    return `${startFormatted} \u2013 ${endFormatted}`
  }, [data])

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const target = e.target as Element | null
      const date = target?.getAttribute("data-date")
      const countAttr = target?.getAttribute("data-count")
      const wrapper = wrapperRef.current

      if (!date || countAttr === null || !target || !wrapper) {
        setHovered((prev) => (prev ? null : prev))
        return
      }

      const wrapperRect = wrapper.getBoundingClientRect()
      const cellRect = target.getBoundingClientRect()
      const x = cellRect.left - wrapperRect.left + cellRect.width / 2
      const y = cellRect.top - wrapperRect.top
      const count = Number(countAttr)

      setHovered((prev) =>
        prev && prev.date === date
          ? prev
          : { x, y, count: Number.isFinite(count) ? count : 0, date }
      )
    },
    []
  )

  const handlePointerLeave = useCallback(() => {
    setHovered(null)
  }, [])

  return (
    <ContributionGraph
      className={cn(fullWidth ? "w-full" : "mx-auto", "py-2", className)}
      data={data}
      year={year}
      blockSize={11}
      blockMargin={3}
      blockRadius={2}
      fullWidth={fullWidth}
    >
      <div
        ref={wrapperRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative w-full"
      >
        <ContributionGraphCalendar
          className="no-scrollbar px-1"
          fullWidth={fullWidth}
          title="GitHub Contributions"
        >
          {({ activity, dayIndex, weekIndex }) => (
            <ContributionGraphBlock
              activity={activity}
              dayIndex={dayIndex}
              weekIndex={weekIndex}
            />
          )}
        </ContributionGraphCalendar>

        {hovered && (
          <div
            role="tooltip"
            style={{
              left: `${hovered.x}px`,
              top: `${hovered.y}px`,
            }}
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-[calc(100%+6px)] rounded-md bg-foreground px-2 py-1 text-[11px] font-medium whitespace-nowrap text-background shadow-md"
          >
            {hovered.count} contribution{hovered.count === 1 ? "" : "s"} on{" "}
            {formatDateLabel(hovered.date)}
          </div>
        )}
      </div>

      <ContributionGraphFooter
        className={cn("px-1 text-xs", fullWidth && "w-full justify-between")}
      >
        <ContributionGraphTotalCount>
          {({ totalCount }) => {
            const formattedTotal = totalCount.toLocaleString("en")

            return (
              <div className="text-xs text-muted-foreground">
                {formattedTotal} contribution{totalCount === 1 ? "" : "s"}
                {dateRangeLabel ? `, ${dateRangeLabel}` : null}
                {". Source: "}
                <a
                  className="text-foreground link-underline"
                  href={githubProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                .
              </div>
            )
          }}
        </ContributionGraphTotalCount>

        <ContributionGraphLegend />
      </ContributionGraphFooter>
    </ContributionGraph>
  )
}

export function GitHubContributionsFallback() {
  return (
    <div className="flex h-40.5 w-full items-center justify-center">
      <Spinner className="text-muted-foreground" />
    </div>
  )
}
