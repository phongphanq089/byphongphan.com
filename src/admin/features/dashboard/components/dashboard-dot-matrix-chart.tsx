import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import type { DashboardMetricKey, TrafficSeriesPoint } from "../types"

interface DashboardDotMatrixChartProps {
  data: TrafficSeriesPoint[]
  metric: DashboardMetricKey
  compareEnabled?: boolean
  selectedDate?: string
  onSelectDate?: (dateKey: string) => void
  height?: number
}

function getMetricValue(
  point: TrafficSeriesPoint,
  metric: DashboardMetricKey
): number {
  switch (metric) {
    case "views":
      return point.pageviews
    case "visitors":
      return point.visitors
    case "time":
      return point.avgTimeSec
    case "clicks":
      return point.clicks
    case "shares":
      return point.shares
    case "registry":
      return point.registry
  }
}

function getPrevMetricValue(
  point: TrafficSeriesPoint,
  metric: DashboardMetricKey
): number {
  switch (metric) {
    case "views":
      return point.prevPageviews
    case "visitors":
      return point.prevVisitors
    case "time":
      return point.prevAvgTimeSec
    case "clicks":
      return point.prevClicks
    case "shares":
      return point.prevShares
    case "registry":
      return point.prevRegistry
  }
}

function formatMetricVal(value: number, metric: DashboardMetricKey): string {
  if (metric === "time") {
    const mins = Math.floor(value / 60)
    const secs = Math.round(value % 60)
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
  }
  return value.toLocaleString()
}

function formatAxisTick(value: number, metric: DashboardMetricKey): string {
  if (metric === "time") {
    if (value >= 60) return `${Math.round(value / 60)}m`
    return `${Math.round(value)}s`
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`
  }
  return String(Math.round(value))
}

function sampleCurveY(
  points: { x: number; y: number }[],
  targetX: number
): number {
  if (points.length === 0) return 0
  if (points.length === 1) return points[0].y
  if (targetX <= points[0].x) return points[0].y
  if (targetX >= points[points.length - 1].x) {
    return points[points.length - 1].y
  }

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    if (targetX >= p0.x && targetX <= p1.x) {
      const span = p1.x - p0.x
      const t = span > 0 ? (targetX - p0.x) / span : 0
      // Smoothstep interpolation between adjacent points for organic curves
      const smooth = t * t * (3 - 2 * t)
      return p0.y + (p1.y - p0.y) * smooth
    }
  }
  return points[points.length - 1].y
}

export function DashboardDotMatrixChart({
  data,
  metric,
  compareEnabled = false,
  selectedDate,
  onSelectDate,
  height = 310,
}: DashboardDotMatrixChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState({ width: 0, height })
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [isDark, setIsDark] = useState(true)

  // Track container dimensions & theme class
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"))
    }
    updateTheme()

    const themeObserver = new MutationObserver(updateTheme)
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (rect && rect.width > 0) {
        setSize({ width: Math.floor(rect.width), height })
      }
    })
    resizeObserver.observe(el)

    return () => {
      themeObserver.disconnect()
      resizeObserver.disconnect()
    }
  }, [height])

  const seriesMeta = useMemo(() => {
    const values = data.map((d) => getMetricValue(d, metric))
    const prevValues = compareEnabled
      ? data.map((d) => getPrevMetricValue(d, metric))
      : []
    const rawMax = Math.max(...values, ...prevValues, 1)
    // Round max up cleanly for nice 4-step Y-axis ticks
    const step =
      rawMax <= 10
        ? Math.ceil(rawMax / 4)
        : Math.ceil(
            rawMax / 4 / Math.pow(10, Math.floor(Math.log10(rawMax)) - 1)
          ) * Math.pow(10, Math.floor(Math.log10(rawMax)) - 1)
    const maxY = Math.max(4, step * 4)

    let peakIndex = 0
    let peakVal = -Infinity
    values.forEach((v, i) => {
      if (v > peakVal) {
        peakVal = v
        peakIndex = i
      }
    })

    return { values, prevValues, maxY, peakIndex }
  }, [data, metric, compareEnabled])

  const padding = useMemo(
    () => ({ top: 18, right: 16, bottom: 32, left: 42 }),
    []
  )

  const coords = useMemo(() => {
    const plotW = Math.max(10, size.width - padding.left - padding.right)
    const plotH = Math.max(10, size.height - padding.top - padding.bottom)
    const count = data.length
    const points = seriesMeta.values.map((v, i) => {
      const x =
        count <= 1
          ? padding.left + plotW / 2
          : padding.left + (i / (count - 1)) * plotW
      const y = padding.top + plotH - (v / seriesMeta.maxY) * plotH
      return { x, y, value: v }
    })

    const prevPoints = seriesMeta.prevValues.map((v, i) => {
      const x =
        count <= 1
          ? padding.left + plotW / 2
          : padding.left + (i / (count - 1)) * plotW
      const y = padding.top + plotH - (v / seriesMeta.maxY) * plotH
      return { x, y, value: v }
    })

    return { plotW, plotH, points, prevPoints }
  }, [data.length, padding, seriesMeta, size.height, size.width])

  // Draw Canvas 2D dot-matrix chart
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width <= 0 || data.length === 0) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = size.width * dpr
    canvas.height = size.height * dpr
    canvas.style.width = `${size.width}px`
    canvas.style.height = `${size.height}px`

    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size.width, size.height)

    const { plotW, plotH, points, prevPoints } = coords
    const baselineY = padding.top + plotH

    const gridColor = isDark
      ? "rgba(255, 255, 255, 0.06)"
      : "rgba(24, 24, 27, 0.07)"
    const axisTextColor = isDark
      ? "rgba(161, 161, 170, 0.72)"
      : "rgba(113, 113, 122, 0.85)"
    const dotRgb = isDark ? "238, 200, 152" : "217, 119, 6"
    const lineColor = isDark
      ? "rgba(245, 214, 172, 0.9)"
      : "rgba(217, 119, 6, 0.9)"
    const prevLineColor = isDark
      ? "rgba(148, 163, 184, 0.5)"
      : "rgba(100, 116, 139, 0.55)"

    // 1. Horizontal grid lines & Y-axis labels (4 steps)
    ctx.font = "500 11px ui-monospace, SFMono-Regular, Menlo, monospace"
    ctx.textAlign = "right"
    ctx.textBaseline = "middle"

    for (let step = 0; step <= 4; step++) {
      const ratio = step / 4
      const y = baselineY - ratio * plotH
      const tickVal = seriesMeta.maxY * ratio

      ctx.beginPath()
      ctx.strokeStyle = gridColor
      ctx.lineWidth = 1
      ctx.moveTo(padding.left, y)
      ctx.lineTo(padding.left + plotW, y)
      ctx.stroke()

      ctx.fillStyle = axisTextColor
      ctx.fillText(formatAxisTick(tickVal, metric), padding.left - 10, y)
    }

    // 2. Dot-matrix halftone fill under the smooth curve
    const spacingX = 5
    const spacingY = 5
    const dotRadius = 1.2

    for (let x = padding.left; x <= padding.left + plotW; x += spacingX) {
      const curveY = sampleCurveY(points, x)
      const colHeight = Math.max(0, baselineY - curveY)
      if (colHeight < 2) continue

      for (let y = baselineY - 2; y >= curveY; y -= spacingY) {
        const distFromTop = y - curveY
        const heightNorm = 1 - distFromTop / Math.max(1, colHeight)
        // Brighter near the curve crest, fading smoothly toward baseline
        const alpha = Math.pow(heightNorm, 0.85) * (isDark ? 0.88 : 0.72)
        if (alpha < 0.04) continue

        ctx.fillStyle = `rgba(${dotRgb}, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(x, y, dotRadius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // 3. Compare previous period dashed ghost line
    if (compareEnabled && prevPoints.length > 1) {
      ctx.save()
      ctx.beginPath()
      ctx.setLineDash([4, 4])
      ctx.strokeStyle = prevLineColor
      ctx.lineWidth = 1.5
      for (
        let x = prevPoints[0].x;
        x <= prevPoints[prevPoints.length - 1].x;
        x += 3
      ) {
        const y = sampleCurveY(prevPoints, x)
        if (x === prevPoints[0].x) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()
    }

    // 4. Crisp top contour line
    if (points.length > 1) {
      ctx.beginPath()
      ctx.strokeStyle = lineColor
      ctx.lineWidth = 1.4
      for (let x = points[0].x; x <= points[points.length - 1].x; x += 2) {
        const y = sampleCurveY(points, x)
        if (x === points[0].x) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    // 5. Peak square marker (like reference screenshot) & selected date marker
    const drawSquareMarker = (idx: number, accent = false) => {
      const pt = points[idx]
      if (!pt) return
      const box = 8
      ctx.save()
      ctx.fillStyle = isDark ? "#18181b" : "#ffffff"
      ctx.strokeStyle = accent ? "#10b981" : isDark ? "#f5d6ac" : "#d97706"
      ctx.lineWidth = 1.8
      ctx.fillRect(pt.x - box / 2, pt.y - box / 2, box, box)
      ctx.strokeRect(pt.x - box / 2, pt.y - box / 2, box, box)
      ctx.restore()
    }

    drawSquareMarker(seriesMeta.peakIndex, false)

    if (selectedDate) {
      const selIdx = data.findIndex((d) => d.key === selectedDate)
      if (selIdx >= 0) {
        drawSquareMarker(selIdx, true)
      }
    }

    // 6. Hover crosshair + glowing point
    if (hoverIndex !== null && points[hoverIndex]) {
      const pt = points[hoverIndex]
      ctx.save()
      ctx.beginPath()
      ctx.setLineDash([3, 3])
      ctx.strokeStyle = isDark
        ? "rgba(255, 255, 255, 0.28)"
        : "rgba(24, 24, 27, 0.25)"
      ctx.lineWidth = 1
      ctx.moveTo(pt.x, padding.top)
      ctx.lineTo(pt.x, baselineY)
      ctx.stroke()
      ctx.restore()

      ctx.beginPath()
      ctx.fillStyle = isDark ? "#f5d6ac" : "#d97706"
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = isDark ? "#09090b" : "#ffffff"
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    // 7. X-axis date labels (evenly spaced, ~6-7 labels)
    ctx.font = "500 11px ui-sans-serif, system-ui, sans-serif"
    ctx.fillStyle = axisTextColor
    ctx.textAlign = "center"
    ctx.textBaseline = "top"

    const maxLabels = Math.min(7, data.length)
    const stepIdx =
      maxLabels <= 1
        ? 1
        : Math.max(1, Math.floor((data.length - 1) / (maxLabels - 1)))
    for (let i = 0; i < data.length; i += stepIdx) {
      const pt = points[i]
      if (!pt) continue
      ctx.fillText(data[i].label, pt.x, baselineY + 10)
    }
    if (data.length > 1 && (data.length - 1) % stepIdx !== 0) {
      const last = data.length - 1
      const pt = points[last]
      if (pt) {
        ctx.textAlign = "right"
        ctx.fillText(data[last].label, pt.x, baselineY + 10)
      }
    }
  }, [
    compareEnabled,
    coords,
    data,
    hoverIndex,
    isDark,
    metric,
    padding,
    selectedDate,
    seriesMeta.maxY,
    seriesMeta.peakIndex,
    size.height,
    size.width,
  ])

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (coords.points.length === 0) return
      const rect = e.currentTarget.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      let closest = 0
      let minDist = Infinity
      coords.points.forEach((pt, idx) => {
        const dist = Math.abs(pt.x - mouseX)
        if (dist < minDist) {
          minDist = dist
          closest = idx
        }
      })
      setHoverIndex(closest)
    },
    [coords.points]
  )

  const handleClick = useCallback(() => {
    if (hoverIndex === null || !onSelectDate) return
    const pt = data[hoverIndex]
    if (!pt || !/^\d{4}-\d{2}-\d{2}$/.test(pt.key)) return
    onSelectDate(pt.key)
  }, [data, hoverIndex, onSelectDate])

  const hoveredPoint = hoverIndex !== null ? data[hoverIndex] : null
  const hoveredCoord = hoverIndex !== null ? coords.points[hoverIndex] : null
  const hoveredVal = hoveredPoint ? getMetricValue(hoveredPoint, metric) : 0
  const hoveredPrevVal = hoveredPoint
    ? getPrevMetricValue(hoveredPoint, metric)
    : 0
  const hoveredDelta =
    hoveredPrevVal > 0
      ? ((hoveredVal - hoveredPrevVal) / hoveredPrevVal) * 100
      : null

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoverIndex(null)}
      onClick={handleClick}
      className="relative w-full cursor-crosshair select-none"
      style={{ height }}
    >
      <canvas ref={canvasRef} className="block size-full" />

      {hoveredPoint && hoveredCoord && (
        <div
          className="pointer-events-none absolute top-2 z-20 min-w-[164px] rounded-xl border border-border/80 bg-popover/95 px-3 py-2 text-xs text-popover-foreground shadow-lg backdrop-blur-md"
          style={{
            left: Math.min(
              Math.max(12, hoveredCoord.x + 12),
              Math.max(12, size.width - 185)
            ),
          }}
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-1">
            <span className="font-medium text-foreground">
              {hoveredPoint.label}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {hoveredPoint.key}
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-4">
            <span className="text-[11px] text-muted-foreground capitalize">
              {metric === "time" ? "Avg time" : metric}
            </span>
            <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {formatMetricVal(hoveredVal, metric)}
            </span>
          </div>
          {compareEnabled && (
            <div className="mt-1 flex items-center justify-between gap-4 text-[11px]">
              <span className="text-muted-foreground">Previous</span>
              <span className="font-mono text-muted-foreground tabular-nums">
                {formatMetricVal(hoveredPrevVal, metric)}
                {hoveredDelta !== null && (
                  <span
                    className={`ml-1.5 ${
                      hoveredDelta >= 0 ? "text-emerald-500" : "text-rose-500"
                    }`}
                  >
                    {hoveredDelta >= 0 ? "+" : ""}
                    {hoveredDelta.toFixed(0)}%
                  </span>
                )}
              </span>
            </div>
          )}
          {/^\d{4}-\d{2}-\d{2}$/.test(hoveredPoint.key) && (
            <p className="mt-1.5 border-t border-border/40 pt-1 text-[10px] text-muted-foreground">
              {selectedDate === hoveredPoint.key
                ? "Click to clear day filter"
                : "Click point to filter by day"}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
