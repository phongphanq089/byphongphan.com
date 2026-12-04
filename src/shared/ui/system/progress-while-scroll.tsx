import NumberFlow from "@number-flow/react"
import { ArrowUp } from "lucide-react"
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react"
import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/shared/lib/utils"
import { InteractiveHint } from "@/shared/ui/system/interactive-hint"

const R = 21 // Ball radius (42px diameter, matching BottomMenu tiles)
const SOCKET = 24
const PULL = 140
const FREE = 0.75
const SHAKE = 1.4
const K = 16
const G = 680
const POOL = 48

type Speck = {
  x: number
  y: number
  vx: number
  vy: number
  t: number
  life: number
  r: number
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
// Progressive elastic curve: linear up to FREE*PULL, then grows continuously without a hard ceiling
const give = (u: number) =>
  u <= FREE ? u : FREE + Math.pow(u - FREE, 0.78) * 0.92
const strainOf = (m: number) => clamp((m - 0.85) / 1.4, 0, 1)

/**
 * Capsule hull joining two circles by their outer tangents, or a single
 * circle when one encloses the other.
 */
function hull(
  ax: number,
  ay: number,
  ra: number,
  bx: number,
  by: number,
  rb: number
) {
  const d = Math.hypot(bx - ax, by - ay)
  const circle = `M${ax - ra},${ay}a${ra},${ra} 0 1,0 ${ra * 2},0a${ra},${ra} 0 1,0 ${-ra * 2},0Z`
  if (d <= Math.abs(ra - rb) + 0.5) return circle
  const th = Math.atan2(by - ay, bx - ax)
  const ph = Math.acos(clamp((ra - rb) / d, -1, 1))
  const pt = (cx: number, cy: number, r: number, t: number) =>
    `${(cx + r * Math.cos(t)).toFixed(2)},${(cy + r * Math.sin(t)).toFixed(2)}`
  return (
    `M${pt(ax, ay, ra, th + ph)}L${pt(bx, by, rb, th + ph)}` +
    `A${rb},${rb} 0 0,0 ${pt(bx, by, rb, th - ph)}` +
    `L${pt(ax, ay, ra, th - ph)}` +
    `A${ra},${ra} 0 1,0 ${pt(ax, ay, ra, th + ph)}Z`
  )
}

/**
 * Scroll-to-top progress button with interactive Slingshot physics:
 * - Click (< 8px pull): smooth-scrolls to top
 * - Pull & release (>= 8px): stretches elastic socket band, fires sparks,
 *   bounces the ball off viewport edges, and scrolls to top.
 */
const ProgressWhileScroll = () => {
  const { scrollYProgress } = useScroll()
  const [progressPercent, setProgressPercent] = useState(0)
  const [activePhase, setActivePhase] = useState<
    "rest" | "held" | "fly" | "return"
  >("rest")
  const [hasPulled, setHasPulled] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const clampedProgress = useTransform(scrollYProgress, (value) =>
    Math.min(Math.max(value, 0), 1)
  )
  const progressAsPercent = useTransform(clampedProgress, (value) =>
    Math.round(value * 100)
  )

  useMotionValueEvent(progressAsPercent, "change", (value) => {
    setProgressPercent(value)
  })

  const socketRef = useRef<HTMLButtonElement | null>(null)
  const ballRef = useRef<HTMLSpanElement | null>(null)
  const bandRef = useRef<SVGPathElement | null>(null)
  const arrowRef = useRef<SVGSVGElement | null>(null)
  const dustRef = useRef<SVGGElement | null>(null)
  const overlaySvgRef = useRef<SVGSVGElement | null>(null)

  const still = useRef(false)
  const unhook = useRef(() => {})

  const S = useRef({
    restX: 0,
    restY: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    bx: 0,
    by: 0,
    bvx: 0,
    bvy: 0,
    phase: "rest" as "rest" | "held" | "fly" | "return",
    flyTime: 0,
    stillTime: 0,
    returnTime: 0,
    raf: 0,
    last: 0,
    appear: 1,
    jx: 0,
    jy: 0,
    grip: null as null | { id: number; real: boolean; dx: number; dy: number },
    strain: 0,
    specks: [] as Speck[],
    pull: 0,
    fired: true,
  })

  const updateRestAnchor = useCallback(() => {
    const el = socketRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const s = S.current
    s.restX = rect.left + rect.width / 2
    s.restY = rect.top + rect.height / 2
    if (s.phase === "rest") {
      s.x = s.restX
      s.y = s.restY
      s.bx = s.restX
      s.by = s.restY
    }
  }, [])

  const puff = (
    x: number,
    y: number,
    dx: number,
    dy: number,
    n: number,
    speed: number,
    spread: number
  ) => {
    if (still.current) return
    const s = S.current
    const aim = Math.atan2(dy, dx)
    for (let i = 0; i < n; i++) {
      const a = aim + (Math.random() - 0.5) * spread
      const v = speed * (0.45 + Math.random() * 0.9)
      s.specks.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        t: 0,
        life: 0.32 + Math.random() * 0.3,
        r: 1.1 + Math.random() * 0.9,
      })
    }
    if (s.specks.length > POOL) s.specks.splice(0, s.specks.length - POOL)
  }

  const paint = useCallback(() => {
    const s = S.current
    const svg = overlaySvgRef.current
    if (svg) {
      svg.setAttribute(
        "viewBox",
        `0 0 ${window.innerWidth} ${window.innerHeight}`
      )
    }

    const b = ballRef.current
    if (b) {
      const sp = Math.hypot(s.vx, s.vy)
      const dxRest = s.restX - s.x
      const dyRest = s.restY - s.y
      const distRest = Math.hypot(dxRest, dyRest)

      let st = 0
      let ang = Math.atan2(s.vy, s.vx)

      if (s.phase === "fly") {
        st = clamp(sp / 2200, 0, 0.36)
      } else if (s.phase === "return") {
        // Aim stretch directly toward the socket while being sucked back
        ang = Math.atan2(dyRest, dxRest)
        const ramp = clamp(s.returnTime / 0.28, 0, 1)
        const distFactor = clamp(distRest / 140, 0, 1)
        st = clamp(ramp * (0.14 + 0.18 * distFactor) + sp / 3200, 0, 0.32)
      }

      // Subtle struggle tremor while held taut or just starting to be pulled in
      const returnStruggle =
        s.phase === "return" && !still.current
          ? clamp(1 - s.returnTime / 0.45, 0, 1) * 0.65
          : 0
      const j =
        s.phase === "held" && !still.current ? s.strain * SHAKE : returnStruggle
      const t = performance.now() / 1000
      s.jx = j * Math.sin(t * 60)
      s.jy = j * Math.cos(t * 49)
      b.style.transform = `translate(${(s.x + s.jx - R).toFixed(2)}px, ${(s.y + s.jy - R).toFixed(2)}px) rotate(${ang}rad) scale(${(1 + st) * s.appear}, ${(1 - st * 0.62) * s.appear}) rotate(${-ang}rad)`
      b.style.opacity = "1"
    }

    const a = arrowRef.current
    if (a) {
      const dir =
        s.phase === "fly"
          ? Math.atan2(s.vy, s.vx)
          : s.phase === "return"
            ? Math.atan2(s.restY - s.y, s.restX - s.x)
            : s.phase === "held" && Math.hypot(s.restX - s.x, s.restY - s.y) > 4
              ? Math.atan2(s.restY - s.y, s.restX - s.x)
              : -Math.PI / 2
      a.style.transform = `rotate(${dir + Math.PI / 2}rad)`
    }

    const g = dustRef.current
    if (g) {
      const cs = g.children
      for (let i = 0; i < cs.length; i++) {
        const c = cs[i] as SVGLineElement
        const p = s.specks[i]
        if (!p) {
          c.setAttribute("opacity", "0")
          continue
        }
        const k = p.t / p.life
        const v = Math.hypot(p.vx, p.vy) || 1
        const len = clamp(v * 0.028, 1.5, 12)
        c.setAttribute("x1", p.x.toFixed(1))
        c.setAttribute("y1", p.y.toFixed(1))
        c.setAttribute("x2", (p.x - (p.vx / v) * len).toFixed(1))
        c.setAttribute("y2", (p.y - (p.vy / v) * len).toFixed(1))
        c.setAttribute("stroke-width", p.r.toFixed(2))
        c.setAttribute("opacity", (0.65 * (1 - k) ** 1.4).toFixed(3))
      }
    }

    const l = bandRef.current
    if (l) {
      l.setAttribute(
        "d",
        hull(
          s.restX,
          s.restY,
          SOCKET,
          s.bx + (s.phase === "held" ? s.jx : 0),
          s.by + (s.phase === "held" ? s.jy : 0),
          R + 4
        )
      )
    }
  }, [])

  const wake = useCallback(() => {
    const s = S.current
    if (s.raf) return
    s.last = performance.now()

    const step = (dt: number) => {
      updateRestAnchor()
      if (s.appear < 1) s.appear = Math.min(1, s.appear + dt * 5)

      let banding = false
      if (s.phase === "held") {
        s.bx = s.x
        s.by = s.y
        s.bvx = s.bvy = 0
      } else if (
        s.phase === "return" &&
        Math.hypot(s.restX - s.x, s.restY - s.y) < SOCKET * 3.4
      ) {
        // Elastic socket reaches out to catch and pull the deformed ball home
        s.bx += (s.x - s.bx) * Math.min(1, dt * 14)
        s.by += (s.y - s.by) * Math.min(1, dt * 14)
        s.bvx = s.bvy = 0
        banding = true
      } else {
        // Underdamped elastic band so it boings back and forth after release
        const k = 980
        const c = 2 * Math.sqrt(k) * 0.16
        s.bvx += (-k * (s.bx - s.restX) - c * s.bvx) * dt
        s.bvy += (-k * (s.by - s.restY) - c * s.bvy) * dt
        s.bx += s.bvx * dt
        s.by += s.bvy * dt
        banding =
          Math.abs(s.bx - s.restX) +
            Math.abs(s.by - s.restY) +
            Math.abs(s.bvx) * 0.01 +
            Math.abs(s.bvy) * 0.01 >
          0.05
        if (!banding) {
          s.bx = s.restX
          s.by = s.restY
          s.bvx = s.bvy = 0
        }
      }

      if (s.specks.length > 0) {
        const drag = Math.exp(-4 * dt)
        for (const p of s.specks) {
          p.t += dt
          p.vx *= drag
          p.vy = p.vy * drag + 60 * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
        }
        s.specks = s.specks.filter((p) => p.t < p.life)
      }

      const dusty = s.specks.length > 0
      if (s.phase === "return") {
        s.returnTime += dt
        const dx = s.restX - s.x
        const dy = s.restY - s.y
        const dist = Math.hypot(dx, dy)

        // Springy magnetic pull with slight overshoot so the return feels elastic
        const pullRamp = clamp(s.returnTime / 0.28, 0.18, 1)
        const kReturn = 92 * pullRamp
        const cReturn = 9.2
        s.vx += (kReturn * dx - cReturn * s.vx) * dt
        s.vy += (kReturn * dy - cReturn * s.vy) * dt
        s.x += s.vx * dt
        s.y += s.vy * dt

        const speed = Math.hypot(s.vx, s.vy)
        if (dist < 2 && speed < 22) {
          s.phase = "rest"
          s.returnTime = 0
          s.x = s.restX
          s.y = s.restY
          s.bx = s.restX
          s.by = s.restY
          s.vx = s.vy = 0
          s.bvx = s.bvy = 0
          s.appear = 1
          setActivePhase("rest")
          return false
        }
        return true
      }
      if (s.phase !== "fly") return s.appear < 1 || banding || dusty

      if (!s.fired && (s.x - s.restX) * s.vx + (s.y - s.restY) * s.vy >= 0) {
        s.fired = true
        const sp = Math.hypot(s.vx, s.vy) || 1
        const ux = s.vx / sp
        const uy = s.vy / sp
        puff(
          s.restX + ux * SOCKET,
          s.restY + uy * SOCKET,
          ux,
          uy,
          Math.round(clamp(10 + s.pull * 10, 10, 34)),
          160 + s.pull * 160,
          1.8
        )
      }

      s.flyTime += dt
      const vw = window.innerWidth
      const vh = window.innerHeight
      // Stronger pulls bounce harder off walls; taper restitution after 2.4s so it settles naturally
      const baseBounce = clamp(0.66 + s.pull * 0.1, 0.66, 0.9)
      const e =
        s.flyTime > 2.4
          ? Math.max(0.45, baseBounce - (s.flyTime - 2.4) * 0.25)
          : baseBounce
      s.vy += G * dt
      s.x += s.vx * dt
      s.y += s.vy * dt

      const m = R * (1 + clamp(Math.hypot(s.vx, s.vy) / 2200, 0, 0.36))
      const emitImpactSparks = (
        nx: number,
        ny: number,
        impactSpeed: number
      ) => {
        if (impactSpeed > 260) {
          puff(
            s.x - nx * R * 0.7,
            s.y - ny * R * 0.7,
            nx,
            ny,
            Math.round(clamp(impactSpeed / 360, 3, 10)),
            clamp(impactSpeed * 0.25, 80, 320),
            1.4
          )
        }
      }
      if (s.x < m) {
        s.x = m
        emitImpactSparks(1, 0, Math.abs(s.vx))
        s.vx = Math.abs(s.vx) * e
      }
      if (s.x > vw - m) {
        s.x = vw - m
        emitImpactSparks(-1, 0, Math.abs(s.vx))
        s.vx = -Math.abs(s.vx) * e
      }
      if (s.y < m) {
        s.y = m
        emitImpactSparks(0, 1, Math.abs(s.vy))
        s.vy = Math.abs(s.vy) * e
      }
      if (s.y > vh - R) {
        s.y = vh - R
        emitImpactSparks(0, -1, Math.abs(s.vy))
        s.vy = -Math.abs(s.vy) * e
        s.vx *= 0.92
        if (Math.abs(s.vy) < 24) s.vy = 0
      }

      if (
        s.flyTime > 3.6 ||
        (s.y >= vh - R - 0.5 && Math.abs(s.vx) < 20 && Math.abs(s.vy) < 2)
      ) {
        s.stillTime += dt
        if (s.stillTime > 0.22 || s.flyTime > 3.6) {
          s.stillTime = 0
          s.flyTime = 0
          s.returnTime = 0
          s.vx = 0
          s.vy = 0
          s.phase = "return"
          setActivePhase("return")
        }
      } else {
        s.stillTime = 0
      }
      return true
    }

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - s.last) / 1000)
      s.last = now
      let busy = false
      for (let i = 0; i < 3; i++) busy = step(dt / 3) || busy
      paint()
      if (!busy && s.phase !== "held") {
        s.raf = 0
        return
      }
      s.raf = requestAnimationFrame(tick)
    }
    s.raf = requestAnimationFrame(tick)
  }, [paint, updateRestAnchor])

  useEffect(() => {
    still.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    updateRestAnchor()
    const s = S.current
    return () => {
      cancelAnimationFrame(s.raf)
      s.raf = 0
      unhook.current()
    }
  }, [updateRestAnchor])

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = S.current
    if (s.grip && e.nativeEvent.isTrusted && !s.grip.real) {
      s.grip = null
      unhook.current()
    }
    if (s.grip || e.button !== 0 || s.phase !== "rest") return

    updateRestAnchor()
    e.preventDefault()
    s.grip = {
      id: e.pointerId,
      real: e.nativeEvent.isTrusted,
      dx: s.restX - e.clientX,
      dy: s.restY - e.clientY,
    }
    s.phase = "held"
    setActivePhase("held")

    const onMove = (ev: PointerEvent) => {
      const g = s.grip
      if (!g || ev.pointerId !== g.id || ev.isTrusted !== g.real) return
      let dx = ev.clientX + g.dx - s.restX
      let dy = ev.clientY + g.dy - s.restY
      const d = Math.hypot(dx, dy)
      const m = give(d / PULL)
      if (d > 0) {
        dx *= (m * PULL) / d
        dy *= (m * PULL) / d
      }
      s.x = s.restX + dx
      s.y = s.restY + dy
      s.strain = strainOf(m)
      wake()
    }

    const onUp = (ev: PointerEvent) => {
      const g = s.grip
      if (!g || ev.pointerId !== g.id || ev.isTrusted !== g.real) return
      s.grip = null
      unhook.current()
      s.strain = 0

      const pulled = Math.hypot(s.restX - s.x, s.restY - s.y)
      if (pulled < 8) {
        s.phase = "rest"
        s.x = s.restX
        s.y = s.restY
        setActivePhase("rest")
        wake()
        handleScrollToTop()
        return
      }

      const u = clamp(pulled / PULL, 0, 3.2)
      const k = K * (0.75 + 0.9 * u)
      s.vx = (s.restX - s.x) * k
      s.vy = (s.restY - s.y) * k
      s.phase = "fly"
      s.flyTime = 0
      s.pull = u
      s.fired = false
      setHasPulled(true)
      setActivePhase("fly")
      handleScrollToTop()
      wake()
    }

    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    unhook.current = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      unhook.current = () => {}
    }
    wake()
  }

  const svgRadius = 17
  const circumference = 2 * Math.PI * svgRadius
  const isScrolled = progressPercent > 0
  const showOverlay = activePhase !== "rest"

  const showHint = !showOverlay && (!hasPulled || isHovered)

  return (
    <>
      <div
        className="relative inline-flex items-center"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <InteractiveHint
          text={isScrolled ? "pull to top!" : "pull me!"}
          direction="down-left"
          arrowSide="left"
          arrowWidth={28}
          arrowHeight={32}
          visible={showHint}
          className="pointer-events-none absolute -top-11 left-3 z-20 hidden whitespace-nowrap sm:flex"
          textClassName="text-sm text-muted-foreground"
        />

        <button
          ref={socketRef}
          type="button"
          draggable={false}
          onPointerDown={handlePointerDown}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              handleScrollToTop()
            }
          }}
          aria-label={isScrolled ? "Scroll to top" : "Scroll to explore"}
          className={cn(
            "group relative flex size-[42px] cursor-grab touch-none items-center justify-center rounded-full border border-border/70 bg-neutral-200 text-neutral-800 shadow-sm transition-transform duration-150 select-none hover:scale-105 active:cursor-grabbing dark:border-white/10 dark:bg-neutral-800 dark:text-zinc-100",
            showOverlay && "opacity-25"
          )}
        >
          <svg
            className="pointer-events-none absolute size-10"
            viewBox="0 0 44 44"
            role="presentation"
          >
            <circle
              cx="22"
              cy="22"
              r={svgRadius}
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-muted-foreground/20 dark:text-white/10"
              fill="none"
            />
            <motion.circle
              cx="22"
              cy="22"
              r={svgRadius}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="text-primary"
              fill="none"
              strokeDasharray={`${circumference}`}
              style={{
                pathLength: clampedProgress,
                rotate: -90,
                transformOrigin: "50% 50%",
              }}
            />
          </svg>

          <div className="relative z-10 flex items-center justify-center select-none">
            <span className="transition-opacity duration-150 group-hover:opacity-0">
              <NumberFlow
                value={progressPercent}
                className="text-[10px] font-bold tracking-tight text-foreground tabular-nums"
                suffix="%"
              />
            </span>
            <ArrowUp
              size={15}
              strokeWidth={2.2}
              aria-hidden="true"
              className="pointer-events-none absolute opacity-0 transition-opacity duration-150 group-hover:opacity-100"
            />
          </div>
        </button>
      </div>

      {/* Full-viewport Slingshot flight overlay portaled to body to escape parent transform */}
      {showOverlay && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
            >
              <svg ref={overlaySvgRef} className="absolute inset-0 size-full">
                <path
                  ref={bandRef}
                  className="fill-neutral-400/35 dark:fill-neutral-700/45"
                />
                <g
                  ref={dustRef}
                  className="stroke-foreground/80"
                  strokeLinecap="round"
                >
                  {Array.from({ length: POOL }, (_, i) => (
                    <line key={i} opacity="0" />
                  ))}
                </g>
              </svg>

              <span
                ref={ballRef}
                style={{ width: R * 2, height: R * 2 }}
                className="absolute top-0 left-0 flex items-center justify-center rounded-full border border-border/80 bg-foreground text-background shadow-xl"
              >
                <ArrowUp ref={arrowRef} size={20} strokeWidth={2.2} />
              </span>
            </div>,
            document.body
          )
        : null}
    </>
  )
}

export default ProgressWhileScroll
