import { useCallback, useEffect, useMemo, useRef } from "react"

import {
  EDITORIAL_THEMES,
  type EditorialTheme,
} from "@/shared/config/editorial-themes"
import { useTheme } from "@/shared/providers/theme-provider"

import {
  clampCurlPoint,
  drawActivePageCurl,
  drawCornerPeek,
} from "./page-curl-geometry"

export type ThemePageCurlProps = {
  sourceSelector?: string
  hidden?: boolean
}

const PEEK_CANVAS_SIZE = 140
const REST_PEEL = 44
const HOVER_PEEL = 80
const SETTLE_EPS = 0.25

type CurlPhysicsState = {
  mode: "idle" | "drag" | "flip"
  hover: boolean
  peekOffset: number
  peekTarget: number
  peekVel: number
  px: number
  py: number
  targetX: number
  targetY: number
  vx: number
  vy: number
  w: number
  h: number
  dragStartTime: number
  dragOriginX: number
  dragOriginY: number
  flipStartTime: number
  flipFromX: number
  flipFromY: number
  cloneMounted: boolean
  rafId: number | null
  lastTime: number
}

function getNextTheme(currentId: string): EditorialTheme {
  const idx = EDITORIAL_THEMES.findIndex((t) => t.id === currentId)
  return EDITORIAL_THEMES[(idx + 1) % EDITORIAL_THEMES.length]
}

export function ThemePageCurl({
  sourceSelector = "#site-editorial-root",
  hidden = false,
}: ThemePageCurlProps) {
  const { activeEditorialTheme, setEditorialPalette } = useTheme()

  const nextTheme = useMemo(
    () => getNextTheme(activeEditorialTheme.id),
    [activeEditorialTheme.id]
  )

  const themeRef = useRef({
    current: activeEditorialTheme,
    next: nextTheme,
    setEditorialPalette,
  })
  useEffect(() => {
    themeRef.current = {
      current: activeEditorialTheme,
      next: nextTheme,
      setEditorialPalette,
    }
  }, [activeEditorialTheme, nextTheme, setEditorialPalette])

  const peekWrapRef = useRef<HTMLDivElement>(null)
  const peekCanvasRef = useRef<HTMLCanvasElement>(null)
  const overlayWrapRef = useRef<HTMLDivElement>(null)
  const underLayerRef = useRef<HTMLDivElement>(null)
  const activeCanvasRef = useRef<HTMLCanvasElement>(null)

  const physRef = useRef<CurlPhysicsState>({
    mode: "idle",
    hover: false,
    peekOffset: REST_PEEL,
    peekTarget: REST_PEEL,
    peekVel: 0,
    px: 0,
    py: 0,
    targetX: 0,
    targetY: 0,
    vx: 0,
    vy: 0,
    w: 1,
    h: 1,
    dragStartTime: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    flipStartTime: 0,
    flipFromX: 0,
    flipFromY: 0,
    cloneMounted: false,
    rafId: null,
    lastTime: 0,
  })

  const drawPeekFrame = useCallback(() => {
    const canvas = peekCanvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const pxSize = Math.round(PEEK_CANVAS_SIZE * dpr)
    if (canvas.width !== pxSize || canvas.height !== pxSize) {
      canvas.width = pxSize
      canvas.height = pxSize
    }
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const { current, next } = themeRef.current
    drawCornerPeek(
      ctx,
      PEEK_CANVAS_SIZE,
      physRef.current.peekOffset,
      current,
      next
    )
  }, [])

  const unmountCloneAndOverlay = useCallback(() => {
    const p = physRef.current
    const under = underLayerRef.current
    const overlay = overlayWrapRef.current
    const activeCanvas = activeCanvasRef.current
    const peekWrap = peekWrapRef.current

    if (under) {
      under.innerHTML = ""
      under.style.clipPath = "none"
    }
    if (activeCanvas) {
      activeCanvas.width = 0
      activeCanvas.height = 0
    }
    if (overlay) {
      overlay.style.display = "none"
      overlay.style.pointerEvents = "none"
    }
    if (peekWrap) {
      peekWrap.style.visibility = "visible"
    }
    p.cloneMounted = false
  }, [])

  const mountCloneAndOverlay = useCallback(() => {
    const p = physRef.current
    if (p.cloneMounted) return

    const sourceEl = document.querySelector(sourceSelector)
    const under = underLayerRef.current
    const overlay = overlayWrapRef.current
    const activeCanvas = activeCanvasRef.current
    const peekWrap = peekWrapRef.current
    if (!sourceEl || !under || !overlay || !activeCanvas) return

    const vw = Math.max(1, window.innerWidth)
    const vh = Math.max(1, window.innerHeight)
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0
    const sourceWidth = sourceEl.getBoundingClientRect().width
    p.w = vw
    p.h = vh

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    activeCanvas.width = Math.round(vw * dpr)
    activeCanvas.height = Math.round(vh * dpr)

    const { next } = themeRef.current
    under.setAttribute("data-editorial-palette", next.id)
    under.setAttribute("data-editorial-palette-scope", "true")
    under.style.backgroundColor = next.bg
    under.style.color = next.fg
    under.style.clipPath = "polygon(0 0, 0 0, 0 0)"

    const clone = sourceEl.cloneNode(true) as HTMLElement
    clone.removeAttribute("id")
    clone.setAttribute("aria-hidden", "true")
    clone.setAttribute("inert", "")
    clone.style.width = `${sourceWidth}px`

    for (const el of clone.querySelectorAll("[id]")) {
      el.removeAttribute("id")
    }
    for (const ignored of clone.querySelectorAll(
      "[data-page-curl-ignore='true']"
    )) {
      ignored.remove()
    }
    // Strip live WebGL/2D canvases so we never duplicate GPU contexts; force static poster <img> visible
    for (const canvas of clone.querySelectorAll("canvas")) {
      canvas.remove()
    }
    for (const poster of clone.querySelectorAll<HTMLElement>(
      ".editorial-footer-poster"
    )) {
      poster.style.opacity = "1"
      poster.style.transition = "none"
    }

    const scrollBox = document.createElement("div")
    scrollBox.style.position = "absolute"
    scrollBox.style.inset = "0"
    scrollBox.style.overflow = "hidden"
    scrollBox.style.pointerEvents = "none"
    scrollBox.appendChild(clone)

    under.innerHTML = ""
    under.appendChild(scrollBox)

    if (peekWrap) {
      peekWrap.style.visibility = "hidden"
    }
    overlay.style.display = "block"
    // Set scrollTop AFTER overlay is visible so layout height is non-zero and scrollTop isn't clamped to 0
    scrollBox.scrollTop = scrollY
    p.cloneMounted = true
  }, [sourceSelector])

  const renderActiveFrameNow = useCallback(() => {
    const p = physRef.current
    const activeCanvas = activeCanvasRef.current
    const under = underLayerRef.current
    const ctx = activeCanvas?.getContext("2d")
    if (!activeCanvas || !under || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const peeled = drawActivePageCurl(
      ctx,
      p.w,
      p.h,
      p.px,
      p.py,
      themeRef.current.current
    )
    under.style.clipPath =
      peeled.length >= 3
        ? `polygon(${peeled.map((pt) => `${pt.x.toFixed(1)}px ${pt.y.toFixed(1)}px`).join(", ")})`
        : "polygon(0 0, 0 0, 0 0)"
  }, [])

  const tickRef = useRef<(now: number) => void>(() => {})

  const startLoop = useCallback(() => {
    const p = physRef.current
    if (p.rafId !== null) return
    p.lastTime = performance.now()
    p.rafId = requestAnimationFrame((now) => tickRef.current(now))
  }, [])

  useEffect(() => {
    tickRef.current = (now: number) => {
      const p = physRef.current
      const dt = Math.min((now - p.lastTime) / 1000, 0.04)
      p.lastTime = now

      if (p.mode === "idle") {
        p.peekVel =
          (p.peekVel + (p.peekTarget - p.peekOffset) * 195 * dt) *
          Math.exp(-15.5 * dt)
        p.peekOffset += p.peekVel * dt

        drawPeekFrame()

        const settled =
          Math.abs(p.peekTarget - p.peekOffset) < SETTLE_EPS &&
          Math.abs(p.peekVel) < SETTLE_EPS

        if (settled) {
          p.peekOffset = p.peekTarget
          p.peekVel = 0
          drawPeekFrame()
          p.rafId = null
          return
        }
        p.rafId = requestAnimationFrame((nextNow) => tickRef.current(nextNow))
        return
      }

      const activeCanvas = activeCanvasRef.current
      const under = underLayerRef.current
      const ctx = activeCanvas?.getContext("2d")
      if (!activeCanvas || !under || !ctx) {
        p.mode = "idle"
        unmountCloneAndOverlay()
        p.rafId = null
        return
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (p.mode === "drag") {
        const follow = Math.min(1, dt * 26)
        p.px += (p.targetX - p.px) * follow
        p.py += (p.targetY - p.py) * follow
        p.vx = 0
        p.vy = 0

        const peeled = drawActivePageCurl(
          ctx,
          p.w,
          p.h,
          p.px,
          p.py,
          themeRef.current.current
        )
        under.style.clipPath =
          peeled.length >= 3
            ? `polygon(${peeled.map((pt) => `${pt.x.toFixed(1)}px ${pt.y.toFixed(1)}px`).join(", ")})`
            : "polygon(0 0, 0 0, 0 0)"

        p.rafId = requestAnimationFrame((nextNow) => tickRef.current(nextNow))
        return
      }

      if (p.mode === "flip") {
        const progress = Math.min(1, (now - p.flipStartTime) / 320)
        const ease = 1 - Math.pow(1 - progress, 3)
        p.px = p.flipFromX + (p.targetX - p.flipFromX) * ease
        p.py = p.flipFromY + (p.targetY - p.flipFromY) * ease

        if (progress >= 1) {
          under.style.clipPath = "none"
          ctx.clearRect(0, 0, p.w, p.h)
          const { next, setEditorialPalette: applyPalette } = themeRef.current
          applyPalette(next.id, { instant: true })

          p.mode = "idle"
          p.peekOffset = 8
          p.peekTarget = p.hover ? HOVER_PEEL : REST_PEEL
          p.peekVel = 0

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              unmountCloneAndOverlay()
              drawPeekFrame()
              startLoop()
            })
          })
          p.rafId = null
          return
        }

        const peeled = drawActivePageCurl(
          ctx,
          p.w,
          p.h,
          p.px,
          p.py,
          themeRef.current.current
        )
        under.style.clipPath =
          peeled.length >= 3
            ? `polygon(${peeled.map((pt) => `${pt.x.toFixed(1)}px ${pt.y.toFixed(1)}px`).join(", ")})`
            : "none"

        p.rafId = requestAnimationFrame((nextNow) => tickRef.current(nextNow))
        return
      }

      p.rafId = null
    }
  }, [drawPeekFrame, startLoop, unmountCloneAndOverlay])

  // Redraw corner peek once when theme changes externally (e.g. from Theme Drawer)
  useEffect(() => {
    if (physRef.current.mode === "idle") {
      drawPeekFrame()
    }
  }, [activeEditorialTheme, nextTheme, drawPeekFrame])

  // Cleanup rAF and clone DOM on unmount
  useEffect(() => {
    const p = physRef.current
    return () => {
      if (p.rafId !== null) {
        cancelAnimationFrame(p.rafId)
        p.rafId = null
      }
      unmountCloneAndOverlay()
    }
  }, [unmountCloneAndOverlay])

  const triggerFullFlip = useCallback(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReducedMotion) {
      themeRef.current.setEditorialPalette(themeRef.current.next.id, {
        instant: true,
      })
      return
    }

    const p = physRef.current
    if (p.mode === "flip") return

    mountCloneAndOverlay()
    if (!p.cloneMounted) return

    if (p.mode === "idle") {
      p.px = p.w - p.peekOffset
      p.py = p.h - p.peekOffset
    }
    p.mode = "flip"
    p.flipStartTime = performance.now()
    p.flipFromX = p.px
    p.flipFromY = p.py
    p.targetX = -p.w * 1.12
    p.targetY = -p.h * 0.12

    if (overlayWrapRef.current) {
      overlayWrapRef.current.style.pointerEvents = "none"
    }
    renderActiveFrameNow()
    startLoop()
  }, [mountCloneAndOverlay, renderActiveFrameNow, startLoop])

  const handlePointerEnter = () => {
    const p = physRef.current
    p.hover = true
    if (p.mode === "idle") {
      p.peekTarget = HOVER_PEEL
      startLoop()
    }
  }

  const handlePointerLeave = () => {
    const p = physRef.current
    p.hover = false
    if (p.mode === "idle") {
      p.peekTarget = REST_PEEL
      startLoop()
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReducedMotion) {
      themeRef.current.setEditorialPalette(themeRef.current.next.id, {
        instant: true,
      })
      return
    }

    const p = physRef.current
    if (p.mode === "flip") return

    e.preventDefault()
    mountCloneAndOverlay()
    if (!p.cloneMounted) return

    p.mode = "drag"
    p.dragStartTime = performance.now()
    p.dragOriginX = e.clientX
    p.dragOriginY = e.clientY
    p.px = p.w - p.peekOffset
    p.py = p.h - p.peekOffset

    const clamped = clampCurlPoint(e.clientX, e.clientY, p.w, p.h, false)
    p.targetX = clamped.x
    p.targetY = clamped.y

    if (overlayWrapRef.current) {
      overlayWrapRef.current.style.pointerEvents = "auto"
    }
    renderActiveFrameNow()

    const onWindowMove = (moveEvent: PointerEvent) => {
      if (physRef.current.mode !== "drag") return
      const nextPt = clampCurlPoint(
        moveEvent.clientX,
        moveEvent.clientY,
        physRef.current.w,
        physRef.current.h,
        false
      )
      physRef.current.targetX = nextPt.x
      physRef.current.targetY = nextPt.y
    }

    const onWindowUp = (upEvent: PointerEvent) => {
      window.removeEventListener("pointermove", onWindowMove)
      window.removeEventListener("pointerup", onWindowUp)
      window.removeEventListener("pointercancel", onWindowUp)

      const cur = physRef.current
      if (cur.mode !== "drag") return

      const elapsed = performance.now() - cur.dragStartTime
      const moved = Math.hypot(
        upEvent.clientX - cur.dragOriginX,
        upEvent.clientY - cur.dragOriginY
      )
      const pulledRatio = (cur.w - cur.px) / cur.w

      if ((elapsed < 260 && moved < 18) || pulledRatio > 0.32) {
        cur.mode = "flip"
        cur.flipStartTime = performance.now()
        cur.flipFromX = cur.px
        cur.flipFromY = cur.py
        cur.targetX = -cur.w * 1.12
        cur.targetY = -cur.h * 0.12
        if (overlayWrapRef.current) {
          overlayWrapRef.current.style.pointerEvents = "none"
        }
      } else {
        cur.mode = "idle"
        cur.peekOffset = Math.max(
          REST_PEEL,
          Math.min(PEEK_CANVAS_SIZE - 8, cur.w - cur.px)
        )
        cur.peekTarget = cur.hover ? HOVER_PEEL : REST_PEEL
        cur.peekVel = 0
        unmountCloneAndOverlay()
        drawPeekFrame()
        startLoop()
      }
    }

    window.addEventListener("pointermove", onWindowMove)
    window.addEventListener("pointerup", onWindowUp)
    window.addEventListener("pointercancel", onWindowUp)
    startLoop()
  }

  return (
    <>
      {/* Compact idle/hover corner peek (0% CPU/GPU when settled) */}
      <div
        ref={peekWrapRef}
        className={`fixed right-0 bottom-0 z-[45] select-none ${
          hidden ? "pointer-events-none opacity-0" : ""
        }`}
        style={{ width: PEEK_CANVAS_SIZE, height: PEEK_CANVAS_SIZE }}
      >
        <canvas
          ref={peekCanvasRef}
          className="pointer-events-none h-full w-full"
          aria-hidden="true"
        />
        <button
          type="button"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              triggerFullFlip()
            }
          }}
          aria-label={`Flip page to switch theme to ${nextTheme.name}`}
          title={`Kéo hoặc bấm để lật sang ${nextTheme.name}`}
          className="absolute right-0 bottom-0 h-24 w-24 cursor-grab touch-none bg-transparent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
        />
      </div>

      {/* Full-viewport overlay mounted ONLY while dragging/flipping */}
      <div
        ref={overlayWrapRef}
        className="pointer-events-none fixed inset-0 z-[60] hidden overflow-hidden select-none"
        aria-hidden="true"
      >
        <div
          ref={underLayerRef}
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ contain: "strict" }}
        />
        <canvas
          ref={activeCanvasRef}
          className="pointer-events-none absolute inset-0 z-[61] h-full w-full"
        />
      </div>
    </>
  )
}
