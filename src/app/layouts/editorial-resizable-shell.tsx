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

export function EditorialResizableShell({
  children,
  defaultWidth = DEFAULT_COL_WIDTH,
  minWidth = MIN_COL_WIDTH,
  footerSelector = "#site-footer",
}: EditorialResizableShellProps) {
  const uid = useId().replace(/:/g, "")
  const subGridId = `bp-subgrid-${uid}`
  const hatchId = `bp-hatch-${uid}`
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
      {/* Always-on subtle blueprint grid + hatched gutters; rulers & px dims appear on hover/drag */}
      <svg
        className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={subGridId}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeDasharray="1 3"
              opacity="0.16"
            />
          </pattern>
          <pattern
            id={hatchId}
            width="8"
            height="8"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke="currentColor"
              strokeWidth="0.8"
              opacity="0.10"
            />
          </pattern>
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

        <g>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill={`url(#${subGridId})`}
          />
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill={`url(#${hatchId})`}
          />
        </g>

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
        <div className="editorial-pill pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2 rounded-full border px-3 py-1 text-[11px] shadow-lg backdrop-blur-md">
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
