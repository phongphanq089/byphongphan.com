import { Pause, Play } from "lucide-react"
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { cn } from "@/shared/lib/utils"
import { useTheme } from "@/shared/providers/theme-provider"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

const LazyHeatmap = lazy(() =>
  import("@paper-design/shaders-react").then((m) => ({ default: m.Heatmap }))
)

// Double italic PP monogram path (synced with src/shared/ui/icons/pp-pixel-mark.tsx)
const PP_ITALIC_PATH =
  "M 7.8 5.8 L 30.8 5.8 C 41.2 5.8 45.2 11.4 43.2 20.6 C 41.3 29.2 35.4 33.8 26.2 33.8 L 12.0 33.8 L 11.5 35.4 L 15.2 35.4 L 13.0 43.0 L 4.8 43.0 L 13.8 15.8 L 29.2 15.8 C 31.8 15.8 33.0 17.0 32.8 19.6 L 32.6 21.4 C 33.6 19.8 33.9 18.0 33.7 16.4 C 33.2 13.4 31.2 12.2 27.6 12.2 L 6.1 12.2 Z"

// Tightly cropped black silhouette on transparent canvas so the PP fills the hero banner.
// @paper-design/shaders adds its own internal blur padding around the image.
const PP_HEATMAP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 5 82 39" width="820" height="390"><g fill="#000000"><path d="${PP_ITALIC_PATH}"/><path d="${PP_ITALIC_PATH}" transform="translate(41, 0)"/></g></svg>`
const PP_HEATMAP_DATA_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PP_HEATMAP_SVG)}`

const STATIC_PALETTES = [
  {
    id: "red",
    label: "Red",
    swatch: "linear-gradient(135deg, #450a0a 0%, #ef4444 55%, #fee2e2 100%)",
    colors: [
      "#1a0505",
      "#450a0a",
      "#991b1b",
      "#dc2626",
      "#f87171",
      "#fecaca",
      "#ffffff",
    ],
  },
  {
    id: "blue",
    label: "Blue",
    swatch: "linear-gradient(135deg, #0f2550 0%, #3b82f6 55%, #dbeafe 100%)",
    colors: [
      "#050b1a",
      "#0f2550",
      "#1f4fa8",
      "#4f8ef0",
      "#9cc8ff",
      "#e2f0ff",
      "#ffffff",
    ],
  },
  {
    id: "green",
    label: "Green",
    swatch: "linear-gradient(135deg, #052e16 0%, #22c55e 55%, #ecfccb 100%)",
    colors: [
      "#031409",
      "#052e16",
      "#15803d",
      "#4ade80",
      "#86efac",
      "#ecfccb",
      "#ffffff",
    ],
  },
  {
    id: "gray",
    label: "Gray",
    swatch: "linear-gradient(135deg, #18181b 0%, #71717a 55%, #f4f4f5 100%)",
    colors: [
      "#09090b",
      "#18181b",
      "#3f3f46",
      "#71717a",
      "#a1a1aa",
      "#e4e4e7",
      "#ffffff",
    ],
  },
] as const

type PaletteId = "theme" | (typeof STATIC_PALETTES)[number]["id"]

const EMPTY_SUBSCRIBE = () => () => {}

function useIsClient() {
  return useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  )
}

function usePrefersReducedMotion() {
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduceMotion(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  return reduceMotion
}

/**
 * Converts any CSS color (oklch, hsl, rgb, hex) into a normalized #rrggbb hex string
 * via a 1x1 offscreen canvas so @paper-design/shaders can parse it reliably.
 */
function cssColorToHex(value: string, fallback: string): string {
  const trimmed = value.trim()
  if (!trimmed || typeof document === "undefined") return fallback

  const probe = document.createElement("span")
  probe.style.color = trimmed
  probe.style.display = "none"
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).color
  document.body.removeChild(probe)

  const match = computed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!match) return fallback

  const toHex = (n: string) =>
    Math.min(255, Math.max(0, Number(n)))
      .toString(16)
      .padStart(2, "0")
  return `#${toHex(match[1] ?? "0")}${toHex(match[2] ?? "0")}${toHex(match[3] ?? "0")}`
}

function mixHex(a: string, b: string, t: number): string {
  const parse = (h: string) => {
    const clean = h.replace("#", "")
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ]
  }
  const [ar = 0, ag = 0, ab = 0] = parse(a)
  const [br = 255, bg = 255, bb = 255] = parse(b)
  const lerp = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, "0")
  return `#${lerp(ar, br)}${lerp(ag, bg)}${lerp(ab, bb)}`
}

interface ThemeColors {
  background: string
  foreground: string
  primary: string
}

const DEFAULT_DARK_COLORS: ThemeColors = {
  background: "#09090b",
  foreground: "#fafafa",
  primary: "#a1a1aa",
}

const DEFAULT_LIGHT_COLORS: ThemeColors = {
  background: "#ffffff",
  foreground: "#09090b",
  primary: "#52525b",
}

function readThemeColors(isDark: boolean): ThemeColors {
  const fallback = isDark ? DEFAULT_DARK_COLORS : DEFAULT_LIGHT_COLORS
  if (typeof document === "undefined") return fallback
  const styles = getComputedStyle(document.documentElement)
  return {
    background: cssColorToHex(
      styles.getPropertyValue("--background"),
      fallback.background
    ),
    foreground: cssColorToHex(
      styles.getPropertyValue("--foreground"),
      fallback.foreground
    ),
    primary: cssColorToHex(
      styles.getPropertyValue("--primary"),
      fallback.primary
    ),
  }
}

function buildThemeRamp(t: ThemeColors): string[] {
  return [
    t.background,
    mixHex(t.background, t.primary, 0.25),
    mixHex(t.background, t.primary, 0.55),
    t.primary,
    mixHex(t.primary, t.foreground, 0.45),
    mixHex(t.primary, t.foreground, 0.8),
    t.foreground,
  ]
}

export function HeroBanner() {
  const mounted = useIsClient()
  const { isDark, editorialPalette, resolvedTheme } = useTheme()
  const sectionRef = useRef<HTMLElement>(null)
  const [playing, setPlaying] = useState(true)
  const [paletteId, setPaletteId] = useState<PaletteId>("theme")
  const [shaderMounted, setShaderMounted] = useState(false)
  const [shaderReady, setShaderReady] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [isTabHidden, setIsTabHidden] = useState(false)
  const [themeColors, setThemeColors] = useState<ThemeColors>(() =>
    isDark ? DEFAULT_DARK_COLORS : DEFAULT_LIGHT_COLORS
  )
  const reduceMotion = usePrefersReducedMotion()

  const activateShader = () => {
    setShaderMounted(true)
  }

  // Defer lazy-loading & mounting the WebGL shader until the first user interaction
  // so initial FCP/LCP/TTI/TBT stay near-zero on mobile and low-end CPUs.
  useEffect(() => {
    if (!mounted || shaderMounted) return

    let cancelled = false
    const onInteract = () => {
      if (cancelled) return
      setShaderMounted(true)
    }

    const events: (keyof WindowEventMap)[] = [
      "pointermove",
      "pointerdown",
      "touchstart",
      "keydown",
      "scroll",
    ]
    for (const evt of events) {
      window.addEventListener(evt, onInteract, { passive: true, once: true })
    }

    return () => {
      cancelled = true
      for (const evt of events) {
        window.removeEventListener(evt, onInteract)
      }
    }
  }, [mounted, shaderMounted])

  useEffect(() => {
    if (!shaderMounted || shaderReady) return
    const timer = window.setTimeout(() => setShaderReady(true), 220)
    return () => window.clearTimeout(timer)
  }, [shaderMounted, shaderReady])

  // Pause the WebGL animation loop when scrolled offscreen or when the tab is hidden
  useEffect(() => {
    if (!mounted) return
    const el = sectionRef.current

    const handleVisibility = () => {
      setIsTabHidden(document.hidden)
    }
    handleVisibility()
    document.addEventListener("visibilitychange", handleVisibility)

    const observer =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              setIsVisible(entry?.isIntersecting ?? true)
            },
            { threshold: 0.05 }
          )
        : null

    if (el && observer) {
      observer.observe(el)
    }

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility)
      observer?.disconnect()
    }
  }, [mounted])

  // Sync shader ramp with the active CSS theme variables whenever theme or editorial palette changes
  useEffect(() => {
    if (!mounted || !shaderMounted) return
    const raf = requestAnimationFrame(() => {
      setThemeColors(readThemeColors(isDark))
    })
    return () => cancelAnimationFrame(raf)
  }, [mounted, shaderMounted, isDark, editorialPalette, resolvedTheme])

  const themeRamp = useMemo(() => buildThemeRamp(themeColors), [themeColors])
  const themeSwatch = useMemo(
    () =>
      `linear-gradient(135deg, ${themeColors.background} 0%, ${themeColors.primary} 55%, ${themeColors.foreground} 100%)`,
    [themeColors]
  )

  const activeColors = useMemo(() => {
    if (paletteId === "theme") return themeRamp
    const found = STATIC_PALETTES.find((p) => p.id === paletteId)
    return found ? [...found.colors] : themeRamp
  }, [paletteId, themeRamp])

  const effectiveSpeed =
    playing && !reduceMotion && isVisible && !isTabHidden ? 0.65 : 0

  return (
    <section
      ref={sectionRef}
      aria-label="Hero Banner"
      className="relative flex w-full flex-col overflow-hidden border-b border-border bg-background"
    >
      {/* Fluid Heatmap Shader Stage matching the PP SVG aspect ratio */}
      <div
        role="img"
        aria-label="PP animated heatmap monogram"
        className="relative z-10 aspect-[82/39] w-full select-none"
      >
        {/* Instant vector PP mark visible on SSR & client navigation until WebGL shader is ready */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 flex size-full items-center justify-center p-[2%] transition-opacity duration-300 ease-out",
            mounted && shaderReady ? "opacity-0" : "opacity-100"
          )}
        >
          <svg viewBox="4 5 82 39" className="h-full w-full">
            <g fill="currentColor" className="text-foreground">
              <path d={PP_ITALIC_PATH} />
              <path d={PP_ITALIC_PATH} transform="translate(41, 0)" />
            </g>
          </svg>
        </div>

        {shaderMounted && (
          <Suspense fallback={null}>
            <LazyHeatmap
              image={PP_HEATMAP_DATA_URI}
              colors={activeColors}
              colorBack="#00000000"
              contour={0.85}
              innerGlow={0.6}
              outerGlow={0}
              noise={0}
              angle={0}
              fit="contain"
              scale={1.45}
              minPixelRatio={1}
              maxPixelCount={960 * 460}
              speed={effectiveSpeed}
              className={cn(
                "absolute inset-0 size-full transition-opacity duration-300 ease-out",
                shaderReady ? "opacity-100" : "opacity-0"
              )}
            />
          </Suspense>
        )}
      </div>

      {/* Dedicated bottom control strip so controls never overlap the PP monogram */}
      <div className="relative z-20 flex w-full items-center justify-between gap-3 border-t border-border/60 bg-background px-3 py-2 sm:px-4">
        <span className="hidden shrink-0 font-mono text-[10px] tracking-[0.18em] text-muted-foreground/70 uppercase sm:inline">
          Heatmap
        </span>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 sm:flex-initial sm:justify-end">
          <div
            role="group"
            aria-label="Heatmap palette"
            className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => {
                setPaletteId("theme")
                activateShader()
              }}
              aria-pressed={paletteId === "theme"}
              className={cn(
                "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                paletteId === "theme"
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <span
                aria-hidden="true"
                className="aspect-square size-3 shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgba(128,128,128,0.28)]"
                style={{ background: themeSwatch }}
              />
              <span>Theme</span>
            </button>

            {STATIC_PALETTES.map((palette) => {
              const isActive = palette.id === paletteId
              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() => {
                    setPaletteId(palette.id)
                    activateShader()
                  }}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="aspect-square size-3 shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgba(128,128,128,0.28)]"
                    style={{ background: palette.swatch }}
                  />
                  <span>{palette.label}</span>
                </button>
              )
            })}
          </div>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px shrink-0 bg-border/60 sm:block"
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => {
                  activateShader()
                  setPlaying((prev) => !prev)
                }}
                aria-label={playing ? "Pause animation" : "Play animation"}
                aria-pressed={!playing}
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {playing ? (
                  <Pause className="size-3.5" />
                ) : (
                  <Play className="size-3.5 translate-x-[0.5px]" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={8} className="text-[11px]">
              {playing ? "Pause" : "Play"}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </section>
  )
}
