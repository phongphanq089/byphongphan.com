import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect

export type EditorialResizableShellProps = {
  children: React.ReactNode
  defaultWidth?: number
  minWidth?: number
  footerSelector?: string
}

const DEFAULT_COL_WIDTH = 820
const MIN_COL_WIDTH = 375
const GUTTER_DIM_THRESHOLD = 26

const BAND_PATTERN_HEIGHT = 960
const GUTTER_PATTERN_WIDTH = 960

const SUBDIVISION_ZONES = [
  { x: 0, width: 36, divider: true },
  { x: 36, width: 52, divider: true },
  { x: 88, width: 88, divider: true },
  { x: 176, width: 128, divider: true },
  { x: 304, width: GUTTER_PATTERN_WIDTH - 304, divider: false },
] as const

interface SubdivisionBand {
  y: number
  height: number
  fineRows: number
}

const SUBDIVISION_BANDS: readonly SubdivisionBand[] = [
  { y: 28, height: 56, fineRows: 2 },
  { y: 128, height: 192, fineRows: 8 },
  { y: 360, height: 96, fineRows: 4 },
  { y: 496, height: 224, fineRows: 8 },
  { y: 760, height: 160, fineRows: 6 },
]

interface HighlightCell {
  x: number
  y: number
  width: number
  height: number
  opacity: number
}

const LEFT_HIGHLIGHT_CELLS: readonly HighlightCell[] = [
  { x: 176, y: 224, width: 128, height: 48, opacity: 0.055 },
  { x: 36, y: 608, width: 52, height: 28, opacity: 0.045 },
]

const RIGHT_HIGHLIGHT_CELLS: readonly HighlightCell[] = [
  { x: 88, y: 28, width: 88, height: 28, opacity: 0.045 },
  { x: 176, y: 552, width: 128, height: 56, opacity: 0.05 },
]

function SubdivisionBands({ cells }: { cells: readonly HighlightCell[] }) {
  return (
    <>
      {SUBDIVISION_BANDS.map((band) => {
        const medRows = Math.max(1, Math.round(band.fineRows / 2))
        const wideRows = Math.max(1, Math.round(band.fineRows / 4))
        const fineStep = band.height / band.fineRows
        const medStep = band.height / medRows
        const wideStep = band.height / wideRows
        const microRows = band.height >= 160 ? band.fineRows * 2 : 0
        const microStep = microRows > 0 ? band.height / microRows : 0

        return (
          <g key={band.y} fill="none" stroke="currentColor">
            {/* Band top & bottom dashed rails spanning full gutter */}
            <line
              x1={0}
              y1={band.y}
              x2={GUTTER_PATTERN_WIDTH}
              y2={band.y}
              strokeWidth="0.9"
              strokeDasharray="3 3"
              opacity="0.2"
            />
            <line
              x1={0}
              y1={band.y + band.height}
              x2={GUTTER_PATTERN_WIDTH}
              y2={band.y + band.height}
              strokeWidth="0.9"
              strokeDasharray="3 3"
              opacity="0.2"
            />

            {/* Vertical dashed column splits (stop cleanly at band edges) */}
            {SUBDIVISION_ZONES.map((zone) =>
              zone.divider ? (
                <line
                  key={`v-${zone.x}`}
                  x1={zone.x + zone.width}
                  y1={band.y}
                  x2={zone.x + zone.width}
                  y2={band.y + band.height}
                  strokeWidth="0.8"
                  strokeDasharray="2 3"
                  opacity="0.16"
                />
              ) : null
            )}

            {/* Zone 0 (0..36): micro horizontal splits on tall bands */}
            {microRows > 0 &&
              Array.from({ length: microRows - 1 }, (_, i) => (
                <line
                  key={`micro-${i}`}
                  x1={0}
                  y1={band.y + (i + 1) * microStep}
                  x2={36}
                  y2={band.y + (i + 1) * microStep}
                  strokeWidth="0.65"
                  strokeDasharray="2 3"
                  opacity="0.09"
                />
              ))}

            {/* Zone 0..1 (0..88): fine horizontal subdivisions */}
            {Array.from({ length: band.fineRows - 1 }, (_, i) => (
              <line
                key={`fine-${i}`}
                x1={0}
                y1={band.y + (i + 1) * fineStep}
                x2={88}
                y2={band.y + (i + 1) * fineStep}
                strokeWidth="0.7"
                strokeDasharray="2 3"
                opacity="0.14"
              />
            ))}

            {/* Zone 2 (88..176): medium horizontal subdivisions */}
            {medRows > 1 &&
              Array.from({ length: medRows - 1 }, (_, i) => (
                <line
                  key={`med-${i}`}
                  x1={88}
                  y1={band.y + (i + 1) * medStep}
                  x2={176}
                  y2={band.y + (i + 1) * medStep}
                  strokeWidth="0.75"
                  strokeDasharray="2 3"
                  opacity="0.13"
                />
              ))}

            {/* Zone 3 (176..304): wide horizontal subdivisions */}
            {wideRows > 1 &&
              Array.from({ length: wideRows - 1 }, (_, i) => (
                <line
                  key={`wide-${i}`}
                  x1={176}
                  y1={band.y + (i + 1) * wideStep}
                  x2={304}
                  y2={band.y + (i + 1) * wideStep}
                  strokeWidth="0.75"
                  strokeDasharray="3 3"
                  opacity="0.11"
                />
              ))}
          </g>
        )
      })}

      {/* Sparse filled accent cells snapped to grid boundaries */}
      {cells.map((cell, idx) => (
        <rect
          key={`cell-${idx}`}
          x={cell.x}
          y={cell.y}
          width={cell.width}
          height={cell.height}
          fill="currentColor"
          opacity={cell.opacity}
        />
      ))}
    </>
  )
}

export function EditorialResizableShell({
  children,
  defaultWidth = DEFAULT_COL_WIDTH,
  minWidth = MIN_COL_WIDTH,
  footerSelector = "#site-footer",
}: EditorialResizableShellProps) {
  const uid = useId().replace(/:/g, "")
  const leftPatternId = `bp-subdiv-left-${uid}`
  const rightPatternId = `bp-subdiv-right-${uid}`
  const rulerTopId = `bp-ruler-top-${uid}`
  const rulerLeftId = `bp-ruler-left-${uid}`

  const [colWidth, setColWidth] = useState(defaultWidth)
  const [hoveredHandles, setHoveredHandles] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const mainColRef = useRef<HTMLDivElement>(null)
  const handlesWrapRef = useRef<HTMLDivElement>(null)
  const resizeLeftRef = useRef<HTMLDivElement>(null)
  const resizeRightRef = useRef<HTMLDivElement>(null)

  const guideLRef = useRef<SVGLineElement>(null)
  const guideRRef = useRef<SVGLineElement>(null)
  const dimLeftRef = useRef<SVGGElement>(null)
  const dimLeftLineRef = useRef<SVGLineElement>(null)
  const dimLeftTickBRef = useRef<SVGLineElement>(null)
  const dimLeftTextRef = useRef<SVGTextElement>(null)
  const dimRightRef = useRef<SVGGElement>(null)
  const dimRightLineRef = useRef<SVGLineElement>(null)
  const dimRightTickARef = useRef<SVGLineElement>(null)
  const dimRightTickBRef = useRef<SVGLineElement>(null)
  const dimRightTextRef = useRef<SVGTextElement>(null)

  const showRulers = hoveredHandles > 0 || isDragging

  const syncMetrics = useCallback(() => {
    const colEl = mainColRef.current
    if (!colEl || typeof window === "undefined") return

    const vw = window.innerWidth
    const vh = window.innerHeight
    const colRect = colEl.getBoundingClientRect()

    const leftX = Math.max(16, colRect.left)
    const rightX = Math.min(vw, colRect.right)
    const leftGutter = Math.max(0, leftX - 16)
    const rightGutter = Math.max(0, vw - rightX)
    const dimY = Math.round(vh * 0.46)

    // Hide fixed handles smoothly once the full-width footer scrolls into viewport center
    const footerEl = document.querySelector(footerSelector)
    const footerCoversCenter = footerEl
      ? footerEl.getBoundingClientRect().top < vh * 0.55
      : false

    const handleOpacity = footerCoversCenter ? "0" : "1"
    const handleEvents = footerCoversCenter ? "none" : "auto"

    if (handlesWrapRef.current) {
      handlesWrapRef.current.style.opacity = handleOpacity
    }
    if (resizeLeftRef.current) {
      resizeLeftRef.current.style.pointerEvents = handleEvents
    }
    if (resizeRightRef.current) {
      resizeRightRef.current.style.pointerEvents = handleEvents
    }

    // Update vertical projection guides
    guideLRef.current?.setAttribute("x1", leftX.toFixed(1))
    guideLRef.current?.setAttribute("x2", leftX.toFixed(1))
    guideRRef.current?.setAttribute("x1", rightX.toFixed(1))
    guideRRef.current?.setAttribute("x2", rightX.toFixed(1))

    // Left gutter dimension line
    if (dimLeftRef.current) {
      if (leftGutter > GUTTER_DIM_THRESHOLD) {
        dimLeftRef.current.style.display = ""
        dimLeftLineRef.current?.setAttribute("x2", leftX.toFixed(1))
        dimLeftLineRef.current?.setAttribute("y1", String(dimY))
        dimLeftLineRef.current?.setAttribute("y2", String(dimY))
        dimLeftTickBRef.current?.setAttribute("x1", leftX.toFixed(1))
        dimLeftTickBRef.current?.setAttribute("x2", leftX.toFixed(1))
        dimLeftTickBRef.current?.setAttribute("y1", String(dimY - 5))
        dimLeftTickBRef.current?.setAttribute("y2", String(dimY + 5))
        if (dimLeftTextRef.current) {
          dimLeftTextRef.current.setAttribute(
            "x",
            (16 + leftGutter / 2).toFixed(1)
          )
          dimLeftTextRef.current.setAttribute("y", String(dimY - 8))
          dimLeftTextRef.current.textContent = `${Math.round(leftGutter)}px`
        }
      } else {
        dimLeftRef.current.style.display = "none"
      }
    }

    // Right gutter dimension line
    if (dimRightRef.current) {
      if (rightGutter > GUTTER_DIM_THRESHOLD) {
        dimRightRef.current.style.display = ""
        dimRightLineRef.current?.setAttribute("x1", rightX.toFixed(1))
        dimRightLineRef.current?.setAttribute("x2", vw.toFixed(1))
        dimRightLineRef.current?.setAttribute("y1", String(dimY))
        dimRightLineRef.current?.setAttribute("y2", String(dimY))
        dimRightTickARef.current?.setAttribute("x1", rightX.toFixed(1))
        dimRightTickARef.current?.setAttribute("x2", rightX.toFixed(1))
        dimRightTickARef.current?.setAttribute("y1", String(dimY - 5))
        dimRightTickARef.current?.setAttribute("y2", String(dimY + 5))
        dimRightTickBRef.current?.setAttribute("x1", (vw - 1).toFixed(1))
        dimRightTickBRef.current?.setAttribute("x2", (vw - 1).toFixed(1))
        dimRightTickBRef.current?.setAttribute("y1", String(dimY - 5))
        dimRightTickBRef.current?.setAttribute("y2", String(dimY + 5))
        if (dimRightTextRef.current) {
          dimRightTextRef.current.setAttribute(
            "x",
            (rightX + rightGutter / 2).toFixed(1)
          )
          dimRightTextRef.current.setAttribute("y", String(dimY - 8))
          dimRightTextRef.current.textContent = `${Math.round(rightGutter)}px`
        }
      } else {
        dimRightRef.current.style.display = "none"
      }
    }
  }, [footerSelector])

  useIsomorphicLayoutEffect(() => {
    syncMetrics()
    const colEl = mainColRef.current
    const observer =
      colEl && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncMetrics())
        : null
    if (colEl && observer) {
      observer.observe(colEl)
    }

    window.addEventListener("resize", syncMetrics)
    window.addEventListener("scroll", syncMetrics, { passive: true })

    return () => {
      observer?.disconnect()
      window.removeEventListener("resize", syncMetrics)
      window.removeEventListener("scroll", syncMetrics)
    }
  }, [syncMetrics])

  // Re-sync after width changes settle
  useEffect(() => {
    const raf = requestAnimationFrame(syncMetrics)
    return () => cancelAnimationFrame(raf)
  }, [colWidth, syncMetrics])

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    side: "left" | "right"
  ) => {
    e.preventDefault()
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)

    const startX = e.clientX
    const startWidth = colWidth
    setIsDragging(true)

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      const maxWidth = Math.max(minWidth, window.innerWidth - 32)
      const nextWidth = Math.round(
        Math.max(
          minWidth,
          Math.min(maxWidth, startWidth + (side === "right" ? dx : -dx) * 2)
        )
      )
      setColWidth(nextWidth)
    }

    const onPointerUp = () => {
      setIsDragging(false)
      target.removeEventListener("pointermove", onPointerMove)
      target.removeEventListener("pointerup", onPointerUp)
      target.removeEventListener("pointercancel", onPointerUp)
    }

    target.addEventListener("pointermove", onPointerMove)
    target.addEventListener("pointerup", onPointerUp)
    target.addEventListener("pointercancel", onPointerUp)
  }

  const handleDoubleClick = () => {
    setColWidth(defaultWidth)
  }

  return (
    <div
      className="relative w-full flex-1"
      data-show-rulers={showRulers ? "true" : "false"}
      data-resizing={isDragging ? "true" : "false"}
    >
      {/* Progressive subdivision dashed blueprint gutters hugging the centered column */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] hidden overflow-hidden sm:block"
      >
        <div
          className="editorial-col relative mx-auto h-full"
          style={{ width: `${colWidth}px` }}
        >
          {/* Left gutter — mirrored outward from the column's left edge */}
          <svg
            className="pointer-events-none absolute top-0 right-full h-full w-[960px] -scale-x-100"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id={leftPatternId}
                width={GUTTER_PATTERN_WIDTH}
                height={BAND_PATTERN_HEIGHT}
                patternUnits="userSpaceOnUse"
              >
                <SubdivisionBands cells={LEFT_HIGHLIGHT_CELLS} />
              </pattern>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill={`url(#${leftPatternId})`}
            />
          </svg>

          {/* Right gutter — extending outward from the column's right edge */}
          <svg
            className="pointer-events-none absolute top-0 left-full h-full w-[960px]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id={rightPatternId}
                width={GUTTER_PATTERN_WIDTH}
                height={BAND_PATTERN_HEIGHT}
                patternUnits="userSpaceOnUse"
              >
                <SubdivisionBands cells={RIGHT_HIGHLIGHT_CELLS} />
              </pattern>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill={`url(#${rightPatternId})`}
            />
          </svg>
        </div>
      </div>

      {/* Hover/drag rulers & live gutter px measurements */}
      <svg
        className="pointer-events-none fixed inset-0 z-[6] h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={rulerTopId}
            width="40"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="11"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.52"
            />
            <line
              x1="8"
              y1="0"
              x2="8"
              y2="5"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.28"
            />
            <line
              x1="16"
              y1="0"
              x2="16"
              y2="5"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.28"
            />
            <line
              x1="24"
              y1="0"
              x2="24"
              y2="7"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.34"
            />
            <line
              x1="32"
              y1="0"
              x2="32"
              y2="5"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.28"
            />
          </pattern>
          <pattern
            id={rulerLeftId}
            width="16"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="11"
              y2="0"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.52"
            />
            <line
              x1="0"
              y1="8"
              x2="5"
              y2="8"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.28"
            />
            <line
              x1="0"
              y1="16"
              x2="5"
              y2="16"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.28"
            />
            <line
              x1="0"
              y1="24"
              x2="7"
              y2="24"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.34"
            />
            <line
              x1="0"
              y1="32"
              x2="5"
              y2="32"
              stroke="currentColor"
              strokeWidth="0.7"
              opacity="0.28"
            />
          </pattern>
        </defs>

        <g className="editorial-bp-rulers">
          <rect
            x="16"
            y="0"
            width="100%"
            height="16"
            fill={`url(#${rulerTopId})`}
          />
          <rect
            x="0"
            y="16"
            width="16"
            height="100%"
            fill={`url(#${rulerLeftId})`}
          />
          <line
            x1="16"
            y1="16"
            x2="100%"
            y2="16"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.22"
          />
          <line
            x1="16"
            y1="16"
            x2="16"
            y2="100%"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.22"
          />

          <line
            ref={guideLRef}
            x1="0"
            y1="0"
            x2="0"
            y2="100%"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.55"
          />
          <line
            ref={guideRRef}
            x1="0"
            y1="0"
            x2="0"
            y2="100%"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.55"
          />

          <g
            ref={dimLeftRef}
            stroke="currentColor"
            fill="currentColor"
            opacity="0.82"
          >
            <line
              ref={dimLeftLineRef}
              x1="16"
              y1="300"
              x2="100"
              y2="300"
              strokeWidth="0.95"
            />
            <line x1="16" y1="295" x2="16" y2="305" strokeWidth="0.95" />
            <line
              ref={dimLeftTickBRef}
              x1="100"
              y1="295"
              x2="100"
              y2="305"
              strokeWidth="0.95"
            />
            <text
              ref={dimLeftTextRef}
              x="58"
              y="292"
              textAnchor="middle"
              stroke="none"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
              fontWeight="600"
            >
              0px
            </text>
          </g>

          <g
            ref={dimRightRef}
            stroke="currentColor"
            fill="currentColor"
            opacity="0.82"
          >
            <line
              ref={dimRightLineRef}
              x1="500"
              y1="300"
              x2="600"
              y2="300"
              strokeWidth="0.95"
            />
            <line
              ref={dimRightTickARef}
              x1="500"
              y1="295"
              x2="500"
              y2="305"
              strokeWidth="0.95"
            />
            <line
              ref={dimRightTickBRef}
              x1="600"
              y1="295"
              x2="600"
              y2="305"
              strokeWidth="0.95"
            />
            <text
              ref={dimRightTextRef}
              x="550"
              y="292"
              textAnchor="middle"
              stroke="none"
              fontFamily="ui-monospace, monospace"
              fontSize="10"
              fontWeight="600"
            >
              0px
            </text>
          </g>
        </g>
      </svg>

      {/* Viewport-Fixed Left & Right Resize Handles (centered mirror matches #editorial-main-col on SSR) */}
      <div
        ref={handlesWrapRef}
        className="pointer-events-none fixed inset-0 z-[35] hidden transition-opacity duration-200 sm:block"
      >
        <div
          className="editorial-col relative mx-auto h-full"
          style={{ width: `${colWidth}px` }}
        >
          <div
            ref={resizeLeftRef}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize column from left edge"
            className="editorial-resize-edge pointer-events-auto absolute top-0 bottom-0 -left-[7px] flex w-[14px] cursor-ew-resize touch-none items-center justify-center"
            title="Drag to resize • Double-click to reset to 580px"
            onPointerEnter={() => setHoveredHandles((c) => c + 1)}
            onPointerLeave={() => setHoveredHandles((c) => Math.max(0, c - 1))}
            onPointerDown={(e) => handlePointerDown(e, "left")}
            onDoubleClick={handleDoubleClick}
          >
            <span className="editorial-resize-pill" />
          </div>

          <div
            ref={resizeRightRef}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize column from right edge"
            className="editorial-resize-edge pointer-events-auto absolute top-0 -right-[7px] bottom-0 flex w-[14px] cursor-ew-resize touch-none items-center justify-center"
            title="Drag to resize • Double-click to reset to 580px"
            onPointerEnter={() => setHoveredHandles((c) => c + 1)}
            onPointerLeave={() => setHoveredHandles((c) => Math.max(0, c - 1))}
            onPointerDown={(e) => handlePointerDown(e, "right")}
            onDoubleClick={handleDoubleClick}
          >
            <span className="editorial-resize-pill" />
          </div>
        </div>
      </div>

      {/* Live Width Pill while dragging */}
      {isDragging && (
        <div className="editorial-pill pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2 rounded-sm border px-3 py-1 text-[11px] backdrop-blur-md">
          {colWidth}px • double-click handle to reset
        </div>
      )}

      {/* Centered Resizable Editorial Column */}
      <div
        id="editorial-main-col"
        ref={mainColRef}
        className="editorial-border editorial-surface editorial-col relative z-10 mx-auto min-h-screen border-x"
        style={{ width: `${colWidth}px` }}
      >
        <span className="editorial-corner-node -top-[3px] -left-[3px]" />
        <span className="editorial-corner-node -top-[3px] -right-[3px]" />
        <span className="editorial-corner-node -bottom-[3px] -left-[3px]" />
        <span className="editorial-corner-node -right-[3px] -bottom-[3px]" />

        {children}
      </div>
    </div>
  )
}
