import { useCallback, useEffect, useId, useRef } from "react"

import { cn } from "@/shared/lib/utils"

export type AboutLotusPondProps = {
  sectionRef: React.RefObject<HTMLElement | null>
  className?: string
}

type FallingPetal = {
  el: SVGGElement
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  swayPhase: number
  swayFreq: number
  swayAmp: number
  scale: number
  waterY: number
  landed: boolean
  landTimer: number
}

type LandingRipple = {
  el: SVGEllipseElement
  age: number
  maxAge: number
  maxRx: number
  maxRy: number
}

type WaterDroplet = {
  el: SVGCircleElement
  x: number
  y: number
  vx: number
  vy: number
  age: number
  maxAge: number
}

type KoiLeapState = {
  active: boolean
  t: number
  duration: number
  startX: number
  endX: number
  waterY: number
  peakH: number
  scale: number
  dir: 1 | -1
  breached: boolean
  splashed: boolean
}

const SVG_NS = "http://www.w3.org/2000/svg"
const SETTLE_EPS = 0.01
const KOI_WATER_Y = 270

function createIdleKoi(scale: number): KoiLeapState {
  return {
    active: false,
    t: 0,
    duration: 1.15,
    startX: 196,
    endX: 270,
    waterY: KOI_WATER_Y,
    peakH: 72,
    scale,
    dir: 1,
    breached: false,
    splashed: false,
  }
}

export function AboutLotusPond({ sectionRef, className }: AboutLotusPondProps) {
  const uid = useId().replace(/:/g, "")
  const id = (name: string) => `${name}-${uid}`

  const svgRef = useRef<SVGSVGElement>(null)
  const windLotusRef = useRef<SVGGElement>(null)
  const windLeafRef = useRef<SVGGElement>(null)
  const ripplesLayerRef = useRef<SVGGElement>(null)
  const waterDropsLayerRef = useRef<SVGGElement>(null)
  const fallingPetalsLayerRef = useRef<SVGGElement>(null)
  const koiGroupRef = useRef<SVGGElement>(null)
  const koiTailRef = useRef<SVGGElement>(null)
  const koi2GroupRef = useRef<SVGGElement>(null)
  const koi2TailRef = useRef<SVGGElement>(null)

  const stateRef = useRef<{
    targetBend: number
    curBend: number
    shakeVel: number
    shakePos: number
    nextPetalIdx: number
    clickCount: number
    isInView: boolean
    prefersReducedMotion: boolean
    petalNodes: SVGPathElement[]
    fallingPetals: FallingPetal[]
    landingRipples: LandingRipple[]
    droplets: WaterDroplet[]
    kois: [KoiLeapState, KoiLeapState]
    koiTimer: number | null
    koiPairTimer: number | null
    regrowTimer: number | null
    petalTimers: number[]
    rafId: number | null
    lastTime: number
  }>({
    targetBend: 0,
    curBend: 0,
    shakeVel: 0,
    shakePos: 0,
    nextPetalIdx: 0,
    clickCount: 0,
    isInView: true,
    prefersReducedMotion: false,
    petalNodes: [],
    fallingPetals: [],
    landingRipples: [],
    droplets: [],
    kois: [createIdleKoi(1.0), createIdleKoi(0.84)],
    koiTimer: null,
    koiPairTimer: null,
    regrowTimer: null,
    petalTimers: [],
    rafId: null,
    lastTime: 0,
  })

  const tickRef = useRef<(now: number) => void>(() => {})

  const startLoop = useCallback(() => {
    const s = stateRef.current
    if (s.rafId !== null) return
    s.lastTime = performance.now()
    s.rafId = requestAnimationFrame((now) => tickRef.current(now))
  }, [])

  const regrowLotus = useCallback(() => {
    const s = stateRef.current
    if (s.regrowTimer !== null) {
      window.clearTimeout(s.regrowTimer)
      s.regrowTimer = null
    }
    for (const tid of s.petalTimers) {
      window.clearTimeout(tid)
    }
    s.petalTimers = []

    const reversed = [...s.petalNodes].reverse()
    reversed.forEach((petal, idx) => {
      const tid = window.setTimeout(() => {
        petal.classList.remove("shed")
      }, idx * 55)
      s.petalTimers.push(tid)
    })
    s.nextPetalIdx = 0
  }, [])

  const shedRealPetals = useCallback(
    (count = 2) => {
      const s = stateRef.current
      const fallingLayer = fallingPetalsLayerRef.current
      if (!fallingLayer) return

      if (s.nextPetalIdx >= s.petalNodes.length) {
        regrowLotus()
        return
      }

      s.shakeVel += (s.nextPetalIdx % 2 === 0 ? 1 : -1) * 16

      const toShed = Math.min(count, s.petalNodes.length - s.nextPetalIdx)
      for (let i = 0; i < toShed; i++) {
        const orig = s.petalNodes[s.nextPetalIdx++]
        orig.classList.add("shed")

        const cx = Number(orig.dataset.cx) || 318
        const cy = Number(orig.dataset.cy) || 140

        const g = document.createElementNS(SVG_NS, "g")
        const inner = document.createElementNS(SVG_NS, "g")
        inner.setAttribute("transform", `translate(${-cx}, ${-cy})`)
        const clone = orig.cloneNode(true) as SVGPathElement
        clone.classList.remove("lotus-petal", "shed")
        inner.appendChild(clone)
        g.appendChild(inner)
        fallingLayer.appendChild(g)

        const driftDir =
          cx < 318 ? -1 : cx > 318 ? 1 : Math.random() > 0.5 ? 1 : -1

        s.fallingPetals.push({
          el: g,
          x: cx,
          y: cy,
          vx: driftDir * (10 + Math.random() * 12),
          vy: 4 + Math.random() * 6,
          rot: 0,
          vrot: driftDir * (28 + Math.random() * 25),
          swayPhase: Math.random() * Math.PI * 2,
          swayFreq: 2.0 + Math.random() * 1.1,
          swayAmp: 15 + Math.random() * 12,
          scale: 1.0,
          waterY: 254 + Math.random() * 32,
          landed: false,
          landTimer: 0,
        })
      }

      if (s.nextPetalIdx >= s.petalNodes.length) {
        if (s.regrowTimer !== null) {
          window.clearTimeout(s.regrowTimer)
        }
        s.regrowTimer = window.setTimeout(regrowLotus, 4000)
      }

      startLoop()
    },
    [regrowLotus, startLoop]
  )

  const launchSingleKoi = useCallback(
    (index: 0 | 1, dir: 1 | -1) => {
      const s = stateRef.current
      const k = s.kois[index]
      if (k.active || s.prefersReducedMotion) return
      const leftX = index === 0 ? 196 : 224
      const rightX = index === 0 ? 270 : 298
      k.active = true
      k.t = 0
      k.duration = (index === 0 ? 1.14 : 1.04) + Math.random() * 0.14
      k.startX = dir === 1 ? leftX : rightX
      k.endX = dir === 1 ? rightX : leftX
      k.waterY = KOI_WATER_Y
      k.peakH = (index === 0 ? 72 : 62) + Math.random() * 12
      k.dir = dir
      k.breached = false
      k.splashed = false
      startLoop()
    },
    [startLoop]
  )

  const triggerKoiLeap = useCallback(
    (forcedDir?: 1 | -1) => {
      const s = stateRef.current
      if (s.prefersReducedMotion) return
      const [k0, k1] = s.kois
      const dir: 1 | -1 = forcedDir ?? (Math.random() > 0.45 ? 1 : -1)

      if (!k0.active && !k1.active) {
        if (Math.random() < 0.45) {
          launchSingleKoi(0, dir)
          if (s.koiPairTimer !== null) {
            window.clearTimeout(s.koiPairTimer)
          }
          s.koiPairTimer = window.setTimeout(() => {
            s.koiPairTimer = null
            launchSingleKoi(1, dir)
          }, 280)
        } else {
          launchSingleKoi(Math.random() > 0.5 ? 0 : 1, dir)
        }
      } else if (!k0.active) {
        launchSingleKoi(0, dir)
      } else if (!k1.active) {
        launchSingleKoi(1, dir)
      }
    },
    [launchSingleKoi]
  )

  useEffect(() => {
    const s = stateRef.current
    const windLotus = windLotusRef.current
    const windLeaf = windLeafRef.current
    const ripplesLayer = ripplesLayerRef.current
    const waterDropsLayer = waterDropsLayerRef.current
    const koiGroups = [koiGroupRef.current, koi2GroupRef.current]
    const koiTails = [koiTailRef.current, koi2TailRef.current]
    const section = sectionRef.current

    const motionQuery =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null
    s.prefersReducedMotion = motionQuery?.matches ?? false

    const handleMotionChange = (e: MediaQueryListEvent) => {
      s.prefersReducedMotion = e.matches
    }
    motionQuery?.addEventListener("change", handleMotionChange)

    if (windLotus) {
      s.petalNodes = Array.from(
        windLotus.querySelectorAll<SVGPathElement>(".lotus-petal")
      ).sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order))
    }

    const spawnWaterRipple = (
      x: number,
      y: number,
      maxRx = 24,
      maxRy = 7.2,
      maxAge = 1.9
    ) => {
      if (!ripplesLayer) return
      const ell = document.createElementNS(SVG_NS, "ellipse")
      ell.setAttribute("cx", x.toFixed(1))
      ell.setAttribute("cy", y.toFixed(1))
      ell.setAttribute("rx", "4")
      ell.setAttribute("ry", "1.3")
      ripplesLayer.appendChild(ell)
      s.landingRipples.push({ el: ell, age: 0, maxAge, maxRx, maxRy })
    }

    const spawnSplashDroplets = (
      x: number,
      y: number,
      count: number,
      strength = 1
    ) => {
      if (!waterDropsLayer) return
      for (let i = 0; i < count; i++) {
        const circle = document.createElementNS(SVG_NS, "circle")
        const radius = 0.9 + Math.random() * 0.9
        circle.setAttribute("r", radius.toFixed(2))
        circle.setAttribute("fill", "#dff2f2")
        waterDropsLayer.appendChild(circle)

        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45
        const speed = (34 + Math.random() * 44) * strength
        s.droplets.push({
          el: circle,
          x: x + (Math.random() - 0.5) * 8,
          y: y - 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          maxAge: 0.48 + Math.random() * 0.25,
        })
      }
    }

    const scheduleNextKoiLeap = () => {
      if (s.koiTimer !== null) {
        window.clearTimeout(s.koiTimer)
        s.koiTimer = null
      }
      if (!s.isInView || s.prefersReducedMotion) return
      const delay = 8500 + Math.random() * 5000
      s.koiTimer = window.setTimeout(() => {
        if (s.isInView && !s.prefersReducedMotion) {
          triggerKoiLeap()
        }
        scheduleNextKoiLeap()
      }, delay)
    }

    const observer =
      section && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              s.isInView = entry?.isIntersecting ?? false
              if (s.isInView) {
                scheduleNextKoiLeap()
              } else if (s.koiTimer !== null) {
                window.clearTimeout(s.koiTimer)
                s.koiTimer = null
              }
            },
            { threshold: 0.15 }
          )
        : null

    if (section && observer) {
      observer.observe(section)
    } else {
      scheduleNextKoiLeap()
    }

    tickRef.current = (now: number) => {
      const dt = Math.min((now - s.lastTime) / 1000, 0.04)
      s.lastTime = now

      s.shakeVel = (s.shakeVel - s.shakePos * 160 * dt) * Math.exp(-5.5 * dt)
      s.shakePos += s.shakeVel * dt
      s.curBend += (s.targetBend - s.curBend) * 0.06

      const totalRot = s.curBend + s.shakePos
      if (windLotus && windLeaf) {
        if (Math.abs(totalRot) > 0.01) {
          windLotus.setAttribute(
            "transform",
            `rotate(${totalRot.toFixed(2)} 318 258)`
          )
          windLeaf.setAttribute(
            "transform",
            `rotate(${(s.curBend * 0.7 + s.shakePos * 0.35).toFixed(2)} 274 212)`
          )
        } else {
          windLotus.removeAttribute("transform")
          windLeaf.removeAttribute("transform")
        }
      }

      for (let idx = 0; idx < s.kois.length; idx++) {
        const k = s.kois[idx]
        const group = koiGroups[idx]
        const tail = koiTails[idx]
        if (!k.active || !group) continue

        k.t += dt / k.duration
        if (k.t >= 1) {
          k.active = false
          group.setAttribute("opacity", "0")
        } else {
          const x = k.startX + (k.endX - k.startX) * k.t
          const y = k.waterY + 14 - 4 * k.peakH * k.t * (1 - k.t)
          const vx = k.endX - k.startX
          const vy = -4 * k.peakH * (1 - 2 * k.t)
          const deg = Math.atan2(vy, vx) * (180 / Math.PI)

          group.setAttribute(
            "transform",
            `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${k.scale}, ${k.scale * k.dir})`
          )
          const fadeIn = Math.min(1, k.t * 7)
          const fadeOut = Math.min(1, (1 - k.t) * 7)
          group.setAttribute("opacity", Math.min(fadeIn, fadeOut).toFixed(2))

          if (tail) {
            const tailSwing = Math.sin(k.t * Math.PI * 5.5 + idx * 1.1) * 14
            tail.setAttribute(
              "transform",
              `rotate(${tailSwing.toFixed(1)} -14 0)`
            )
          }

          if (!k.breached && y < k.waterY + 2) {
            k.breached = true
            spawnWaterRipple(x, k.waterY, 22 * k.scale, 6.4 * k.scale, 1.7)
            spawnSplashDroplets(x, k.waterY, 5, 0.85 * k.scale)
          }

          if (!k.splashed && k.t > 0.72 && y >= k.waterY - 2) {
            k.splashed = true
            spawnWaterRipple(x, k.waterY, 32 * k.scale, 9.2 * k.scale, 2.2)
            spawnWaterRipple(
              x,
              k.waterY + 1.5,
              20 * k.scale,
              5.6 * k.scale,
              1.6
            )
            spawnSplashDroplets(x, k.waterY, 8, 1.05 * k.scale)
          }
        }
      }

      for (let i = s.droplets.length - 1; i >= 0; i--) {
        const d = s.droplets[i]
        d.age += dt
        d.vy += 170 * dt
        d.x += d.vx * dt
        d.y += d.vy * dt
        const progress = d.age / d.maxAge
        if (progress >= 1 || d.y > KOI_WATER_Y + 6) {
          d.el.remove()
          s.droplets.splice(i, 1)
        } else {
          d.el.setAttribute("cx", d.x.toFixed(1))
          d.el.setAttribute("cy", d.y.toFixed(1))
          d.el.setAttribute("opacity", ((1 - progress) * 0.85).toFixed(2))
        }
      }

      for (let i = s.fallingPetals.length - 1; i >= 0; i--) {
        const p = s.fallingPetals[i]
        if (!p.landed) {
          p.swayPhase += p.swayFreq * dt
          p.vy = Math.min(34, p.vy + 46 * dt)
          p.vx =
            p.vx * Math.exp(-1.2 * dt) + Math.cos(p.swayPhase) * p.swayAmp * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.rot += (p.vrot * 0.35 + Math.sin(p.swayPhase) * 42) * dt

          const flipY = 0.55 + 0.45 * Math.abs(Math.cos(p.swayPhase * 0.8))
          p.el.setAttribute(
            "transform",
            `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(1)}) scale(${p.scale.toFixed(2)}, ${(p.scale * flipY).toFixed(2)})`
          )

          if (p.y >= p.waterY) {
            p.landed = true
            p.y = p.waterY
            spawnWaterRipple(p.x, p.y)
          }
        } else {
          p.landTimer += dt
          p.x += Math.sin(now * 0.002 + p.swayPhase) * 4 * dt
          const alpha = Math.max(0, 1 - Math.max(0, p.landTimer - 1.4) / 1.4)
          p.el.setAttribute("opacity", alpha.toFixed(2))
          p.el.setAttribute(
            "transform",
            `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) rotate(${(p.rot * 0.25).toFixed(1)}) scale(${(p.scale * 0.95).toFixed(2)}, ${(p.scale * 0.42).toFixed(2)})`
          )
          if (alpha <= 0.01) {
            p.el.remove()
            s.fallingPetals.splice(i, 1)
          }
        }
      }

      for (let i = s.landingRipples.length - 1; i >= 0; i--) {
        const rp = s.landingRipples[i]
        rp.age += dt
        const t = rp.age / rp.maxAge
        if (t >= 1) {
          rp.el.remove()
          s.landingRipples.splice(i, 1)
        } else {
          const ease = 1 - Math.pow(1 - t, 3)
          rp.el.setAttribute("rx", (4 + ease * rp.maxRx).toFixed(1))
          rp.el.setAttribute("ry", (1.3 + ease * rp.maxRy).toFixed(1))
          rp.el.setAttribute("opacity", ((1 - t) * 0.55).toFixed(2))
        }
      }

      const active =
        Math.abs(s.targetBend - s.curBend) > SETTLE_EPS ||
        Math.abs(s.shakePos) > SETTLE_EPS ||
        Math.abs(s.shakeVel) > SETTLE_EPS ||
        s.kois.some((k) => k.active) ||
        s.droplets.length > 0 ||
        s.fallingPetals.length > 0 ||
        s.landingRipples.length > 0

      if (active) {
        s.rafId = requestAnimationFrame((nextNow) => tickRef.current(nextNow))
      } else {
        s.curBend = s.targetBend
        s.shakePos = 0
        s.shakeVel = 0
        s.rafId = null
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!section) return
      const r = section.getBoundingClientRect()
      s.targetBend = ((e.clientX - r.left) / Math.max(1, r.width) - 0.65) * 4.5
      startLoop()
    }

    const onPointerLeave = () => {
      s.targetBend = 0
      startLoop()
    }

    section?.addEventListener("pointermove", onPointerMove)
    section?.addEventListener("pointerleave", onPointerLeave)

    return () => {
      motionQuery?.removeEventListener("change", handleMotionChange)
      observer?.disconnect()
      section?.removeEventListener("pointermove", onPointerMove)
      section?.removeEventListener("pointerleave", onPointerLeave)

      if (s.rafId !== null) {
        cancelAnimationFrame(s.rafId)
        s.rafId = null
      }
      if (s.koiTimer !== null) {
        window.clearTimeout(s.koiTimer)
        s.koiTimer = null
      }
      if (s.koiPairTimer !== null) {
        window.clearTimeout(s.koiPairTimer)
        s.koiPairTimer = null
      }
      if (s.regrowTimer !== null) {
        window.clearTimeout(s.regrowTimer)
        s.regrowTimer = null
      }
      for (const tid of s.petalTimers) {
        window.clearTimeout(tid)
      }
      s.petalTimers = []
      for (const fp of s.fallingPetals) fp.el.remove()
      for (const rp of s.landingRipples) rp.el.remove()
      for (const dp of s.droplets) dp.el.remove()
      s.fallingPetals = []
      s.landingRipples = []
      s.droplets = []
    }
  }, [sectionRef, startLoop, triggerKoiLeap])

  return (
    <svg
      ref={svgRef}
      role="button"
      tabIndex={0}
      aria-label="Click lotus to shed petals into the pond"
      onClick={(e) => {
        e.stopPropagation()
        shedRealPetals(2)
        const s = stateRef.current
        s.clickCount += 1
        const svgEl = svgRef.current
        let nearWater = false
        if (svgEl) {
          const rect = svgEl.getBoundingClientRect()
          const svgY =
            36 + ((e.clientY - rect.top) / Math.max(1, rect.height)) * 284
          nearWater = svgY > 230
        }
        if (nearWater || s.clickCount % 3 === 0) {
          triggerKoiLeap()
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          shedRealPetals(2)
          triggerKoiLeap()
        }
      }}
      viewBox="115 36 340 284"
      className={cn(
        "fluid-lotus absolute right-2 bottom-0 z-20 h-auto cursor-pointer opacity-95 outline-none select-none focus:outline-none",
        className
      )}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Click vào hoa sen để cánh sen rụng xuống mặt nước</title>
      <defs>
        <filter
          id={id("abWaterBlur")}
          x="-25%"
          y="-25%"
          width="150%"
          height="150%"
        >
          <feGaussianBlur stdDeviation="4.2" />
        </filter>
        <filter
          id={id("abSoftGlow")}
          x="-40%"
          y="-40%"
          width="180%"
          height="180%"
        >
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id={id("abPadMain")} cx="46%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#52754f" />
          <stop offset="48%" stopColor="#355236" />
          <stop offset="86%" stopColor="#203523" />
          <stop offset="100%" stopColor="#162619" />
        </radialGradient>
        <radialGradient id={id("abPadDark")} cx="50%" cy="45%" r="58%">
          <stop offset="0%" stopColor="#3d593d" />
          <stop offset="65%" stopColor="#233825" />
          <stop offset="100%" stopColor="#142117" />
        </radialGradient>
        <radialGradient id={id("abHighLeaf")} cx="50%" cy="62%" r="56%">
          <stop offset="0%" stopColor="#233a27" />
          <stop offset="55%" stopColor="#446546" />
          <stop offset="100%" stopColor="#698b66" />
        </radialGradient>
        <linearGradient id={id("abStem")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2c442d" />
          <stop offset="45%" stopColor="#5a7f56" />
          <stop offset="100%" stopColor="#253b27" />
        </linearGradient>
        <linearGradient id={id("abPetalBack")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c97d94" />
          <stop offset="45%" stopColor="#965067" />
          <stop offset="100%" stopColor="#5d2c3e" />
        </linearGradient>
        <linearGradient id={id("abPetalMid")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eab3c4" />
          <stop offset="42%" stopColor="#c67892" />
          <stop offset="100%" stopColor="#7c3e54" />
        </linearGradient>
        <linearGradient id={id("abPetalFront")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6d2dd" />
          <stop offset="35%" stopColor="#d78ca5" />
          <stop offset="82%" stopColor="#9e546d" />
          <stop offset="100%" stopColor="#6c3448" />
        </linearGradient>
        <linearGradient id={id("abPetalCenter")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8dce5" />
          <stop offset="48%" stopColor="#d992aa" />
          <stop offset="100%" stopColor="#8b465d" />
        </linearGradient>
        <radialGradient id={id("abStamen")} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#e9e48a" />
          <stop offset="55%" stopColor="#a5b858" />
          <stop offset="100%" stopColor="#5a7335" />
        </radialGradient>
        <linearGradient id={id("abViolet")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9fa4e8" />
          <stop offset="55%" stopColor="#686ab5" />
          <stop offset="100%" stopColor="#3c3c75" />
        </linearGradient>
        <linearGradient id={id("abWhite")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e9eee9" />
          <stop offset="58%" stopColor="#b7c2bc" />
          <stop offset="100%" stopColor="#76847e" />
        </linearGradient>
        <clipPath id={id("koiWaterClip")}>
          <rect x="115" y="36" width="340" height="234" />
        </clipPath>
        <linearGradient id={id("koiBody")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6efe6" />
          <stop offset="55%" stopColor="#dfd2c0" />
          <stop offset="100%" stopColor="#9b8b7a" />
        </linearGradient>
        <linearGradient id={id("koiPatch")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#df5933" />
          <stop offset="100%" stopColor="#a8341c" />
        </linearGradient>
        <linearGradient id={id("koiFin")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(246, 238, 228, 0.72)" />
          <stop offset="100%" stopColor="rgba(218, 206, 192, 0.16)" />
        </linearGradient>
        <linearGradient id={id("koiGoldBody")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#faf0b8" />
          <stop offset="52%" stopColor="#e2a93b" />
          <stop offset="100%" stopColor="#8c5816" />
        </linearGradient>
        <linearGradient id={id("koiGoldFin")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(250, 236, 178, 0.72)" />
          <stop offset="100%" stopColor="rgba(220, 170, 72, 0.16)" />
        </linearGradient>
      </defs>

      {/* Reflections & Expanding Water Ripples */}
      <g opacity="0.88">
        <ellipse
          cx="318"
          cy="242"
          rx="44"
          ry="15"
          fill="#9a566d"
          opacity="0.16"
          filter={`url(#${id("abWaterBlur")})`}
        />
        <ellipse
          cx="235"
          cy="228"
          rx="64"
          ry="18"
          fill="#182b1c"
          opacity="0.42"
          filter={`url(#${id("abWaterBlur")})`}
        />
        <ellipse
          cx="330"
          cy="272"
          rx="48"
          ry="13"
          fill="#1b3020"
          opacity="0.38"
          filter={`url(#${id("abWaterBlur")})`}
        />

        <g fill="none" stroke="#c5dfdf" strokeWidth="0.8">
          <ellipse
            cx="318"
            cy="259"
            rx="16"
            ry="4.8"
            className="ripple-ring ripple-delay-2"
          />
          <ellipse cx="318" cy="259" rx="16" ry="4.8" className="ripple-ring" />
          <ellipse
            cx="164"
            cy="276"
            rx="18"
            ry="5.4"
            className="ripple-ring ripple-delay-1"
          />
        </g>
      </g>

      {/* Elevated Cupped Lotus Leaf */}
      <g ref={windLeafRef}>
        <g className="anim-high-leaf">
          <path
            d="M 274 212 Q 282 146 286 78"
            stroke={`url(#${id("abStem")})`}
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 244 68 C 254 54, 276 50, 298 54 C 316 57, 328 65, 325 75 C 321 86, 302 92, 282 91 C 260 90, 240 81, 244 68 Z"
            fill={`url(#${id("abHighLeaf")})`}
            stroke="rgba(180,210,175,0.22)"
            strokeWidth="0.8"
          />
          <g stroke="rgba(175,212,168,0.25)" strokeWidth="0.65" fill="none">
            <path d="M 284 74 L 250 67" />
            <path d="M 284 74 L 263 58" />
            <path d="M 284 74 L 284 54" />
            <path d="M 284 74 L 306 58" />
            <path d="M 284 74 L 320 69" />
            <path d="M 284 74 L 308 84" />
            <path d="M 284 74 L 262 84" />
          </g>
        </g>
      </g>

      {/* Large Central Floating Pad with V-Notch, Veins, Meniscus & Dewdrop */}
      <g className="anim-pad-a">
        <path
          d="M 176 226 C 170 205, 198 189, 238 189 C 278 189, 305 204, 301 224 C 297 241, 265 251, 224 249 C 204 248, 190 242, 184 236 L 234 218 L 176 226 Z"
          fill="none"
          stroke="rgba(195,228,220,0.24)"
          strokeWidth="2.2"
          transform="translate(0, 2.5)"
        />
        <path
          d="M 176 226 C 170 205, 198 189, 238 189 C 278 189, 305 204, 301 224 C 297 241, 265 251, 224 249 C 204 248, 190 242, 184 236 L 234 218 L 176 226 Z"
          fill={`url(#${id("abPadMain")})`}
          stroke="rgba(170,205,165,0.22)"
          strokeWidth="0.9"
        />
        <g stroke="rgba(165,205,155,0.22)" strokeWidth="0.7" fill="none">
          <path d="M 234 218 Q 204 206 184 212" />
          <path d="M 234 218 Q 214 198 206 193" />
          <path d="M 234 218 Q 238 198 240 190" />
          <path d="M 234 218 Q 262 200 278 197" />
          <path d="M 234 218 Q 274 212 299 216" />
          <path d="M 234 218 Q 268 232 288 237" />
          <path d="M 234 218 Q 246 238 250 248" />
        </g>
        <ellipse
          cx="252"
          cy="222"
          rx="2.6"
          ry="1.8"
          fill="rgba(225,245,240,0.45)"
        />
        <circle cx="251.2" cy="221.4" r="0.8" fill="rgba(255,255,255,0.85)" />
      </g>

      {/* Right-Bottom Floating Pad */}
      <g className="anim-pad-b">
        <path
          d="M 294 260 C 292 246, 316 238, 344 240 C 372 242, 388 254, 382 266 C 376 278, 346 283, 318 279 C 304 277, 297 271, 295 266 L 336 258 L 294 260 Z"
          fill={`url(#${id("abPadMain")})`}
          stroke="rgba(180,215,185,0.22)"
          strokeWidth="0.85"
        />
        <g stroke="rgba(165,205,155,0.20)" strokeWidth="0.65" fill="none">
          <path d="M 336 258 L 308 247" />
          <path d="M 336 258 L 338 241" />
          <path d="M 336 258 L 368 248" />
          <path d="M 336 258 L 378 263" />
          <path d="M 336 258 L 352 278" />
        </g>
      </g>

      <ellipse
        cx="268"
        cy="298"
        rx="46"
        ry="15"
        fill={`url(#${id("abPadDark")})`}
        opacity="0.68"
      />
      <ellipse
        cx="386"
        cy="296"
        rx="42"
        ry="13"
        fill={`url(#${id("abPadDark")})`}
        opacity="0.62"
      />

      {/* Mini Pink Bloom */}
      <g className="anim-mini-pink">
        <g transform="translate(332, 248) scale(0.9)">
          <path
            d="M 0 0 C -18 -4, -22 -14, -15 -18 C -8 -12, -3 -6, 0 0 Z"
            fill={`url(#${id("abPetalBack")})`}
          />
          <path
            d="M 0 0 C 18 -4, 22 -14, 15 -18 C 8 -12, 3 -6, 0 0 Z"
            fill={`url(#${id("abPetalBack")})`}
          />
          <path
            d="M 0 0 C -12 -10, -10 -22, -3 -24 C 1 -16, 1 -7, 0 0 Z"
            fill={`url(#${id("abPetalMid")})`}
          />
          <path
            d="M 0 0 C 12 -10, 10 -22, 3 -24 C -1 -16, -1 -7, 0 0 Z"
            fill={`url(#${id("abPetalMid")})`}
          />
          <path
            d="M 0 2 C -14 2, -20 -6, -13 -11 C -6 -7, -2 -2, 0 2 Z"
            fill={`url(#${id("abPetalFront")})`}
          />
          <path
            d="M 0 2 C 14 2, 20 -6, 13 -11 C 6 -7, 2 -2, 0 2 Z"
            fill={`url(#${id("abPetalFront")})`}
          />
          <path
            d="M 0 2 C -6 -6, -5 -16, 0 -19 C 5 -16, 6 -6, 0 2 Z"
            fill={`url(#${id("abPetalCenter")})`}
          />
          <ellipse
            cx="0"
            cy="-4"
            rx="4.5"
            ry="2.6"
            fill={`url(#${id("abStamen")})`}
          />
        </g>
      </g>

      {/* Delicate Violet Water Lily */}
      <g className="anim-mini-violet">
        <g transform="translate(188, 260)">
          <path
            d="M 0 0 C -22 -2, -28 -12, -20 -17 C -11 -11, -4 -4, 0 0 Z"
            fill={`url(#${id("abViolet")})`}
            opacity="0.88"
          />
          <path
            d="M 0 0 C 22 -2, 28 -12, 20 -17 C 11 -11, 4 -4, 0 0 Z"
            fill={`url(#${id("abViolet")})`}
            opacity="0.88"
          />
          <path
            d="M 0 0 C -16 -10, -16 -24, -8 -27 C -2 -18, 0 -8, 0 0 Z"
            fill={`url(#${id("abViolet")})`}
          />
          <path
            d="M 0 0 C 16 -10, 16 -24, 8 -27 C 2 -18, 0 -8, 0 0 Z"
            fill={`url(#${id("abViolet")})`}
          />
          <path
            d="M 0 2 C -9 -10, -6 -24, 0 -29 C 6 -24, 9 -10, 0 2 Z"
            fill={`url(#${id("abViolet")})`}
          />
          <ellipse
            cx="0"
            cy="-5"
            rx="5"
            ry="3"
            fill={`url(#${id("abStamen")})`}
          />
        </g>
      </g>

      {/* Complete Unclipped White Lotus Bloom */}
      <g className="anim-mini-pink" style={{ animationDelay: "-2.2s" }}>
        <g transform="translate(402, 250) scale(0.76)">
          <path
            d="M 0 0 C -22 -3, -28 -14, -20 -20 C -11 -13, -4 -5, 0 0 Z"
            fill={`url(#${id("abWhite")})`}
            opacity="0.82"
          />
          <path
            d="M 0 0 C 22 -3, 28 -14, 20 -20 C 11 -13, 4 -5, 0 0 Z"
            fill={`url(#${id("abWhite")})`}
            opacity="0.82"
          />
          <path
            d="M 0 0 C -15 -11, -15 -26, -7 -29 C -1 -19, 0 -8, 0 0 Z"
            fill={`url(#${id("abWhite")})`}
            opacity="0.92"
          />
          <path
            d="M 0 0 C 15 -11, 15 -26, 7 -29 C 1 -19, 0 -8, 0 0 Z"
            fill={`url(#${id("abWhite")})`}
            opacity="0.92"
          />
          <path
            d="M 0 2 C -9 -10, -6 -25, 0 -30 C 6 -25, 9 -10, 0 2 Z"
            fill={`url(#${id("abWhite")})`}
          />
          <path
            d="M 0 3 C -17 4, -24 -3, -16 -9 C -8 -5, -3 0, 0 3 Z"
            fill={`url(#${id("abWhite")})`}
            opacity="0.95"
          />
          <path
            d="M 0 3 C 17 4, 24 -3, 16 -9 C 8 -5, 3 0, 0 3 Z"
            fill={`url(#${id("abWhite")})`}
            opacity="0.95"
          />
          <ellipse
            cx="0"
            cy="-5"
            rx="5.2"
            ry="3"
            fill={`url(#${id("abStamen")})`}
          />
        </g>
      </g>

      {/* Hero Tall Pink Lotus Blossom */}
      <g ref={windLotusRef}>
        <g className="anim-tall-lotus">
          <path
            d="M 318 258 Q 315 212 318 164"
            stroke={`url(#${id("abStem")})`}
            strokeWidth="3.6"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 312 162 Q 318 172 324 162 Q 318 166 312 162 Z"
            fill="#466843"
          />
          <g className="anim-petal-breath">
            {/* Inner/Back petals (shed last: order 9..11) */}
            <path
              className="lotus-petal"
              data-order="11"
              data-cx="318"
              data-cy="121"
              d="M 318 156 C 304 134, 304 102, 318 86 C 332 102, 332 134, 318 156 Z"
              fill={`url(#${id("abPetalBack")})`}
            />
            <path
              className="lotus-petal"
              data-order="10"
              data-cx="302"
              data-cy="126"
              d="M 318 158 C 296 142, 286 112, 300 94 C 312 106, 318 130, 318 158 Z"
              fill={`url(#${id("abPetalBack")})`}
            />
            <path
              className="lotus-petal"
              data-order="9"
              data-cx="334"
              data-cy="126"
              d="M 318 158 C 340 142, 350 112, 336 94 C 324 106, 318 130, 318 158 Z"
              fill={`url(#${id("abPetalBack")})`}
            />

            {/* Mid-tier petals (shed mid: order 5..8) */}
            <path
              className="lotus-petal"
              data-order="8"
              data-cx="298"
              data-cy="128"
              d="M 318 158 C 292 146, 284 118, 294 98 C 307 110, 314 132, 318 158 Z"
              fill={`url(#${id("abPetalMid")})`}
            />
            <path
              className="lotus-petal"
              data-order="7"
              data-cx="338"
              data-cy="128"
              d="M 318 158 C 344 146, 352 118, 342 98 C 329 110, 322 132, 318 158 Z"
              fill={`url(#${id("abPetalMid")})`}
            />
            <path
              className="lotus-petal"
              data-order="6"
              data-cx="290"
              data-cy="134"
              d="M 318 160 C 282 152, 266 128, 274 106 C 290 114, 306 134, 318 160 Z"
              fill={`url(#${id("abPetalMid")})`}
            />
            <path
              className="lotus-petal"
              data-order="5"
              data-cx="346"
              data-cy="134"
              d="M 318 160 C 354 152, 370 128, 362 106 C 346 114, 330 134, 318 160 Z"
              fill={`url(#${id("abPetalMid")})`}
            />

            {/* Golden-green seed pod & stamens */}
            <g filter={`url(#${id("abSoftGlow")})`}>
              <ellipse
                cx="318"
                cy="134"
                rx="13"
                ry="8.5"
                fill={`url(#${id("abStamen")})`}
                opacity="0.92"
              />
              <g
                stroke="#f4ee98"
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.88"
              >
                <line x1="308" y1="136" x2="305" y2="124" />
                <line x1="311" y1="135" x2="310" y2="122" />
                <line x1="315" y1="134" x2="315" y2="121" />
                <line x1="319" y1="134" x2="320" y2="121" />
                <line x1="323" y1="135" x2="325" y2="122" />
                <line x1="327" y1="136" x2="330" y2="124" />
              </g>
            </g>

            {/* Outer front petals (shed first: order 0..4) */}
            <path
              className="lotus-petal"
              data-order="4"
              data-cx="318"
              data-cy="145"
              d="M 318 164 C 306 160, 304 140, 318 126 C 332 140, 330 160, 318 164 Z"
              fill={`url(#${id("abPetalFront")})`}
              stroke="rgba(255,230,240,0.32)"
              strokeWidth="0.65"
            />
            <path
              className="lotus-petal"
              data-order="3"
              data-cx="302"
              data-cy="144"
              d="M 318 163 C 296 162, 286 142, 297 124 C 308 134, 314 148, 318 163 Z"
              fill={`url(#${id("abPetalCenter")})`}
              stroke="rgba(255,225,235,0.26)"
              strokeWidth="0.6"
            />
            <path
              className="lotus-petal"
              data-order="2"
              data-cx="334"
              data-cy="144"
              d="M 318 163 C 340 162, 350 142, 339 124 C 328 134, 322 148, 318 163 Z"
              fill={`url(#${id("abPetalCenter")})`}
              stroke="rgba(255,225,235,0.26)"
              strokeWidth="0.6"
            />
            <path
              className="lotus-petal"
              data-order="1"
              data-cx="292"
              data-cy="144"
              d="M 318 162 C 284 162, 268 144, 276 124 C 292 130, 306 144, 318 162 Z"
              fill={`url(#${id("abPetalFront")})`}
              stroke="rgba(255,225,235,0.22)"
              strokeWidth="0.6"
            />
            <path
              className="lotus-petal"
              data-order="0"
              data-cx="344"
              data-cy="144"
              d="M 318 162 C 352 162, 368 144, 360 124 C 344 130, 330 144, 318 162 Z"
              fill={`url(#${id("abPetalFront")})`}
              stroke="rgba(255,225,235,0.22)"
              strokeWidth="0.6"
            />
          </g>
        </g>
      </g>

      {/* Floating Fireflies */}
      <g filter={`url(#${id("abSoftGlow")})`}>
        <circle
          cx="248"
          cy="148"
          r="1.7"
          fill="#fef08a"
          className="lotus-firefly"
        />
        <circle
          cx="378"
          cy="172"
          r="1.4"
          fill="#fde047"
          className="lotus-firefly"
          style={{ animationDelay: "-2.4s" }}
        />
      </g>

      {/* Painterly Leaping Kohaku Koi (clipped cleanly at water surface y=268) */}
      <g clipPath={`url(#${id("koiWaterClip")})`} pointerEvents="none">
        <g ref={koiGroupRef} opacity="0">
          {/* Flowing Bifurcated Tail Fin */}
          <g ref={koiTailRef}>
            <path
              d="M -14 0 C -22 -5, -28 -11, -30 -8 C -26 -3, -24 -1, -24 0 C -24 1, -26 3, -30 8 C -28 11, -22 5, -14 0 Z"
              fill={`url(#${id("koiFin")})`}
              stroke="rgba(255,248,240,0.35)"
              strokeWidth="0.45"
            />
            <g stroke="rgba(255,248,240,0.28)" strokeWidth="0.35">
              <line x1="-15" y1="0" x2="-27" y2="-6" />
              <line x1="-15" y1="0" x2="-24" y2="0" />
              <line x1="-15" y1="0" x2="-27" y2="6" />
            </g>
          </g>

          {/* Translucent Dorsal Fin */}
          <path
            d="M -6 -4.5 C -3 -10.5, 3 -10.5, 6 -4.5 Z"
            fill={`url(#${id("koiFin")})`}
          />

          {/* Swept Pectoral Fin */}
          <path
            d="M 5 3.2 C 2 9, -4 10.5, -5.5 7.5 C -3.5 5.2, 1 3.6, 5 3.2 Z"
            fill={`url(#${id("koiFin")})`}
          />

          {/* Hydrodynamic Body */}
          <path
            d="M 18 0.4 C 15 -4.2, 7 -6, -2 -4.8 C -8.5 -3.8, -13 -1.8, -15.5 0 C -13 1.8, -8.5 3.8, -2 4.6 C 7 5.6, 15 4, 18 0.4 Z"
            fill={`url(#${id("koiBody")})`}
          />

          {/* Organic Kohaku Vermilion Markings */}
          <path
            d="M 14.5 -1.6 C 11 -4.6, 6 -4.8, 3.5 -2.4 C 6.5 -0.8, 11 -0.6, 14.5 -1.6 Z"
            fill={`url(#${id("koiPatch")})`}
          />
          <path
            d="M 1 -4.6 C -4 -4.5, -8.5 -2.8, -10.5 -0.8 C -6 0.6, -1.5 -0.6, 1 -4.6 Z"
            fill={`url(#${id("koiPatch")})`}
          />

          {/* Ink Sumi Spots & Dorsal Specular Highlight */}
          <circle cx="-4.5" cy="-1.2" r="1.05" fill="#262224" opacity="0.88" />
          <circle cx="8.2" cy="-1.4" r="0.7" fill="#262224" opacity="0.82" />
          <path
            d="M 12 -3.2 Q 3 -4.6 -7 -2.4"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="0.6"
            strokeLinecap="round"
          />

          {/* Gill Arc, Glossy Eye & Barbels */}
          <path
            d="M 9.5 -2.8 Q 8.2 0.2 9.8 2.8"
            fill="none"
            stroke="rgba(120,95,80,0.45)"
            strokeWidth="0.45"
          />
          <circle cx="13.5" cy="-0.8" r="1.05" fill="#181618" />
          <circle cx="13.8" cy="-1.1" r="0.36" fill="#ffffff" />
          <path
            d="M 17.6 1.2 Q 20 2.6 19.2 4.2"
            fill="none"
            stroke="#e8dac8"
            strokeWidth="0.42"
            strokeLinecap="round"
          />
          <path
            d="M 17.2 1.8 Q 18.8 3.2 18 4.4"
            fill="none"
            stroke="#e8dac8"
            strokeWidth="0.35"
            strokeLinecap="round"
          />
        </g>

        {/* 2nd Koi: Golden Yamabuki Ogon */}
        <g ref={koi2GroupRef} opacity="0">
          <g ref={koi2TailRef}>
            <path
              d="M -14 0 C -22 -5, -28 -11, -30 -8 C -26 -3, -24 -1, -24 0 C -24 1, -26 3, -30 8 C -28 11, -22 5, -14 0 Z"
              fill={`url(#${id("koiGoldFin")})`}
              stroke="rgba(255,244,200,0.38)"
              strokeWidth="0.45"
            />
            <g stroke="rgba(255,244,200,0.28)" strokeWidth="0.35">
              <line x1="-15" y1="0" x2="-27" y2="-6" />
              <line x1="-15" y1="0" x2="-24" y2="0" />
              <line x1="-15" y1="0" x2="-27" y2="6" />
            </g>
          </g>

          <path
            d="M -6 -4.5 C -3 -10.5, 3 -10.5, 6 -4.5 Z"
            fill={`url(#${id("koiGoldFin")})`}
          />
          <path
            d="M 5 3.2 C 2 9, -4 10.5, -5.5 7.5 C -3.5 5.2, 1 3.6, 5 3.2 Z"
            fill={`url(#${id("koiGoldFin")})`}
          />
          <path
            d="M 18 0.4 C 15 -4.2, 7 -6, -2 -4.8 C -8.5 -3.8, -13 -1.8, -15.5 0 C -13 1.8, -8.5 3.8, -2 4.6 C 7 5.6, 15 4, 18 0.4 Z"
            fill={`url(#${id("koiGoldBody")})`}
          />
          <path
            d="M 12 -2.6 C 7 -4.6, 0 -4.6, -5 -2.2 C 0 -1.2, 7 -1.2, 12 -2.6 Z"
            fill="#c4781e"
            opacity="0.55"
          />
          <path
            d="M 12 -3.2 Q 3 -4.6 -7 -2.4"
            fill="none"
            stroke="rgba(255,252,225,0.52)"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
          <path
            d="M 9.5 -2.8 Q 8.2 0.2 9.8 2.8"
            fill="none"
            stroke="rgba(120,76,18,0.45)"
            strokeWidth="0.45"
          />
          <circle cx="13.5" cy="-0.8" r="1.05" fill="#181618" />
          <circle cx="13.8" cy="-1.1" r="0.36" fill="#ffffff" />
          <path
            d="M 17.6 1.2 Q 20 2.6 19.2 4.2"
            fill="none"
            stroke="#f5df9c"
            strokeWidth="0.42"
            strokeLinecap="round"
          />
          <path
            d="M 17.2 1.8 Q 18.8 3.2 18 4.4"
            fill="none"
            stroke="#f5df9c"
            strokeWidth="0.35"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Dynamic Layers for Falling Petals, Splash Droplets & Water Ripples */}
      <g
        ref={ripplesLayerRef}
        fill="none"
        stroke="#d5eded"
        strokeWidth="0.85"
      />
      <g ref={waterDropsLayerRef} pointerEvents="none" />
      <g ref={fallingPetalsLayerRef} />
    </svg>
  )
}
