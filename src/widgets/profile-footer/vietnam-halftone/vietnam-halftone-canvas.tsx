import { useEffect, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"
import { useTheme } from "@/shared/providers/theme-provider"

import {
  createSceneFxState,
  drawDayKitesScene,
  drawNightLanternsScene,
} from "./scene-fx-renderer"
import { createHalftoneProgram } from "./shaders"
import {
  createWordmarkLetters,
  drawWordmarkCanvas,
  stepWordmarkSprings,
} from "./wordmark-renderer"

export type VietnamHalftoneFooterCanvasProps = {
  /** Sync day/night & color tint with the active editorial palette. */
  useEditorialTheme?: boolean
  /** Brand wordmark rendered behind the karst mountains (default: "byphongphan"). */
  wordmark?: string
  /** Bayer halftone dot cell size in CSS pixels (default: 2). */
  dotSize?: number
  /** Panorama background image URL (default: "/images/vietnam-countryside.webp"). */
  backgroundImage?: string
  /** Grayscale sky/foreground mask image URL (default: "/images/vietnam-sky-mask.png"). */
  maskImage?: string
  /** Override initial Day/Night mode instead of reading from the active theme. */
  defaultNight?: boolean
  /** Override RGB tint [r, g, b] in 0..1 range. */
  tintColor?: readonly [number, number, number]
  /** Override tint strength in 0..1 range. */
  tintAmount?: number
  /** Toggle animated day kites & birds (default: true). */
  showKites?: boolean
  /** Toggle night star lantern, canal lanterns, sky lanterns & fireflies (default: true). */
  showNightLanterns?: boolean
  /** Show bottom caption and Day/Night toggle button (default: true). */
  showControls?: boolean
  /** Custom caption shown in Day mode. */
  dayCaption?: string
  /** Custom caption shown in Night mode. */
  nightCaption?: string
  /** Height in px of the feathered top gradient bridge (default: 112; <= 0 disables). */
  topFadeHeight?: number
  /** Cap internal WebGL framebuffer width in px to reduce GPU load (default: 1120). */
  maxRenderWidth?: number
  /** Target idle frame rate cap in FPS; boosts automatically on hover/transitions (default: 24). */
  maxFps?: number
  /** Extra classes for the outer wrapper. */
  className?: string
  /** Extra classes for the aspect-ratio stage container. */
  stageClassName?: string
}

const DEFAULT_TINT: readonly [number, number, number] = [1.0, 1.0, 1.0]
const FX_BASE_WIDTH = 960
const FX_BASE_HEIGHT = 540
const FX_SCALE = 0.5
const FX_WIDTH = FX_BASE_WIDTH * FX_SCALE
const FX_HEIGHT = FX_BASE_HEIGHT * FX_SCALE

function createLinearTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return tex
}

function initCanvasTexture(
  gl: WebGL2RenderingContext,
  unit: number,
  tex: WebGLTexture | null,
  source: HTMLCanvasElement
): void {
  gl.activeTexture(unit)
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
}

function updateCanvasTexture(
  gl: WebGL2RenderingContext,
  unit: number,
  tex: WebGLTexture | null,
  source: HTMLCanvasElement
): void {
  gl.activeTexture(unit)
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source)
}

export function VietnamHalftoneFooterCanvas({
  useEditorialTheme = false,
  wordmark = "byphongphan",
  dotSize = 2,
  backgroundImage = "/images/vietnam-countryside.webp",
  maskImage = "/images/vietnam-sky-mask.png",
  defaultNight,
  tintColor,
  tintAmount,
  showKites = true,
  showNightLanterns = true,
  showControls = true,
  dayCaption = "Chiều quê hương • Thả diều sáo & chăn trâu",
  nightCaption = "Đêm quê hương • Rước đèn ông sao & hoa đăng",
  topFadeHeight = 112,
  maxRenderWidth = 1120,
  maxFps = 24,
  className,
  stageClassName,
}: VietnamHalftoneFooterCanvasProps) {
  const { activeEditorialTheme, isDark } = useTheme()

  const baseIsNight =
    defaultNight !== undefined
      ? defaultNight
      : useEditorialTheme
        ? activeEditorialTheme.isNight
        : isDark
  const targetTint =
    tintColor ?? (useEditorialTheme ? activeEditorialTheme.tint : DEFAULT_TINT)
  const targetTintAmt =
    tintAmount ?? (useEditorialTheme ? activeEditorialTheme.tintAmt : 0.0)

  const [nightOverride, setNightOverride] = useState<{
    base: boolean
    value: boolean
  } | null>(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const assetKey = `${backgroundImage}|${maskImage}`
  const [readyAssetKey, setReadyAssetKey] = useState<string | null>(null)
  const isCanvasReady = readyAssetKey === assetKey && !webglFailed

  const isNight =
    nightOverride && nightOverride.base === baseIsNight
      ? nightOverride.value
      : baseIsNight

  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Live theme/mode/prop refs read inside the WebGL2 render loop without recreating the context
  const isNightRef = useRef(isNight)
  const targetTintRef = useRef(targetTint)
  const targetTintAmtRef = useRef(targetTintAmt)
  const dotSizeRef = useRef(dotSize)
  const showKitesRef = useRef(showKites)
  const showNightLanternsRef = useRef(showNightLanterns)
  const maxRenderWidthRef = useRef(maxRenderWidth)
  const maxFpsRef = useRef(maxFps)
  const requestStaticRenderRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    isNightRef.current = isNight
    targetTintRef.current = targetTint
    targetTintAmtRef.current = targetTintAmt
    dotSizeRef.current = Math.max(1, dotSize)
    showKitesRef.current = showKites
    showNightLanternsRef.current = showNightLanterns
    maxRenderWidthRef.current = Math.max(320, maxRenderWidth)
    maxFpsRef.current = Math.max(1, maxFps)
    requestStaticRenderRef.current?.()
  }, [
    isNight,
    targetTint,
    targetTintAmt,
    dotSize,
    showKites,
    showNightLanterns,
    maxRenderWidth,
    maxFps,
  ])

  useEffect(() => {
    const stageEl = stageRef.current
    const canvas = canvasRef.current
    if (!stageEl || !canvas) return

    const gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: true,
      premultipliedAlpha: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    })

    if (!gl) {
      setWebglFailed(true)
      return
    }

    let disposed = false
    let isVisible = true
    let isPageHidden = typeof document !== "undefined" ? document.hidden : false
    let rafId = 0

    const motionQuery =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null
    let prefersReducedMotion = motionQuery?.matches ?? false

    const textCanvas = document.createElement("canvas")
    textCanvas.width = 1400
    textCanvas.height = 460
    const textCtx = textCanvas.getContext("2d")
    if (!textCtx) return

    const letters = createWordmarkLetters(textCtx, textCanvas.width, wordmark)
    const textTex = createLinearTexture(gl)
    drawWordmarkCanvas(textCtx, textCanvas.width, textCanvas.height, letters)
    initCanvasTexture(gl, gl.TEXTURE2, textTex, textCanvas)

    const renderWordmark = () => {
      drawWordmarkCanvas(textCtx, textCanvas.width, textCanvas.height, letters)
      updateCanvasTexture(gl, gl.TEXTURE2, textTex, textCanvas)
    }

    const kiteCanvas = document.createElement("canvas")
    kiteCanvas.width = FX_WIDTH
    kiteCanvas.height = FX_HEIGHT
    const kiteCtx = kiteCanvas.getContext("2d")
    const kiteTex = createLinearTexture(gl)
    initCanvasTexture(gl, gl.TEXTURE3, kiteTex, kiteCanvas)

    const nightFxCanvas = document.createElement("canvas")
    nightFxCanvas.width = FX_WIDTH
    nightFxCanvas.height = FX_HEIGHT
    const nightFxCtx = nightFxCanvas.getContext("2d")
    const nightFxTex = createLinearTexture(gl)
    initCanvasTexture(gl, gl.TEXTURE4, nightFxTex, nightFxCanvas)

    const sceneFxState = createSceneFxState()

    const prog = createHalftoneProgram(gl)
    if (!prog) return
    gl.useProgram(prog)

    const vbo = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )
    const aPos = gl.getAttribLocation(prog, "aPos")
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    let loadedTextures = 0
    let notifiedReady = false
    let forceRender = true
    let kiteCleared = false
    let nightFxCleared = false

    const createImageTexture = (src: string, unit: number) => {
      const tex = createLinearTexture(gl)
      gl.activeTexture(unit)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([20, 14, 2, 255])
      )
      const img = new Image()
      let counted = false
      const upload = () => {
        if (disposed) return
        gl.activeTexture(unit)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        if (!counted) {
          counted = true
          loadedTextures += 1
        }
        forceRender = true
        if (prefersReducedMotion && isVisible && !isPageHidden && rafId === 0) {
          rafId = requestAnimationFrame(frame)
        }
      }
      img.onload = upload
      img.src = src
      if (img.complete && img.naturalWidth > 0) {
        upload()
      }
      return tex
    }

    const bgTex = createImageTexture(backgroundImage, gl.TEXTURE0)
    const maskTex = createImageTexture(maskImage, gl.TEXTURE1)

    const uResolution = gl.getUniformLocation(prog, "uResolution")
    const uTime = gl.getUniformLocation(prog, "uTime")
    const uMouse = gl.getUniformLocation(prog, "uMouse")
    const uNight = gl.getUniformLocation(prog, "uNight")
    const uGridSize = gl.getUniformLocation(prog, "uGridSize")
    const uThemeTint = gl.getUniformLocation(prog, "uThemeTint")
    const uTintAmt = gl.getUniformLocation(prog, "uTintAmt")
    const uShowFireflies = gl.getUniformLocation(prog, "uShowFireflies")
    const uBgTex = gl.getUniformLocation(prog, "uBgTex")
    const uMaskTex = gl.getUniformLocation(prog, "uMaskTex")
    const uTextTex = gl.getUniformLocation(prog, "uTextTex")
    const uKiteTex = gl.getUniformLocation(prog, "uKiteTex")
    const uNightFxTex = gl.getUniformLocation(prog, "uNightFxTex")

    gl.uniform1i(uBgTex, 0)
    gl.uniform1i(uMaskTex, 1)
    gl.uniform1i(uTextTex, 2)
    gl.uniform1i(uKiteTex, 3)
    gl.uniform1i(uNightFxTex, 4)

    const targetMouse = { x: 0.5, y: 0.5 }
    const smoothMouse = { x: 0.5, y: 0.5 }
    let isHovered = false
    let nightVal = isNightRef.current ? 1.0 : 0.0
    const smoothTint = [...targetTintRef.current]
    let smoothTintAmt = targetTintAmtRef.current
    let renderScale = 1

    const handlePointerMove = (e: PointerEvent) => {
      isHovered = true
      const r = stageEl.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return
      targetMouse.x = (e.clientX - r.left) / r.width
      targetMouse.y = 1.0 - (e.clientY - r.top) / r.height
    }
    const handlePointerLeave = () => {
      isHovered = false
      targetMouse.x = 0.5
      targetMouse.y = 0.5
    }

    stageEl.addEventListener("pointerenter", handlePointerMove)
    stageEl.addEventListener("pointermove", handlePointerMove)
    stageEl.addEventListener("pointerleave", handlePointerLeave)

    const resize = () => {
      const r = stageEl.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1)
      const rawW = r.width * dpr
      const maxW = maxRenderWidthRef.current
      const w = Math.max(1, Math.floor(Math.min(rawW, maxW)))
      const h = Math.max(1, Math.floor(w * (r.height / r.width)))
      renderScale = w / r.width
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
        forceRender = true
      }
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize()
            if (
              prefersReducedMotion &&
              isVisible &&
              !isPageHidden &&
              rafId === 0 &&
              !disposed
            ) {
              rafId = requestAnimationFrame(frame)
            }
          })
        : null
    resizeObserver?.observe(stageEl)
    window.addEventListener("resize", resize)
    resize()

    let lastRenderTime = performance.now()
    let wordmarkMoving = false

    const scheduleFrame = () => {
      if (disposed || !isVisible || isPageHidden) return
      if (rafId === 0) {
        rafId = requestAnimationFrame(frame)
      }
    }

    requestStaticRenderRef.current = () => {
      forceRender = true
      if (prefersReducedMotion) {
        scheduleFrame()
      }
    }

    const frame = (now: number) => {
      rafId = 0
      if (disposed || !isVisible || isPageHidden) return

      const targetNight = isNightRef.current ? 1.0 : 0.0
      const tTint = targetTintRef.current
      const isTransitioningNight = Math.abs(targetNight - nightVal) > 0.001
      const isTransitioningTint =
        Math.abs(tTint[0] - smoothTint[0]) > 0.002 ||
        Math.abs(tTint[1] - smoothTint[1]) > 0.002 ||
        Math.abs(tTint[2] - smoothTint[2]) > 0.002 ||
        Math.abs(targetTintAmtRef.current - smoothTintAmt) > 0.002

      const isActive =
        isHovered ||
        wordmarkMoving ||
        isTransitioningNight ||
        isTransitioningTint
      const targetFps = isActive
        ? Math.max(maxFpsRef.current, 36)
        : maxFpsRef.current
      const minInterval = 1000 / targetFps
      const elapsed = now - lastRenderTime

      if (!forceRender && !prefersReducedMotion && elapsed < minInterval) {
        scheduleFrame()
        return
      }

      forceRender = false
      const dt = prefersReducedMotion
        ? 0.016
        : Math.min(Math.max(elapsed / 1000, 0.001), 0.06)
      lastRenderTime = now
      const tSec = now * 0.001

      if (prefersReducedMotion) {
        smoothMouse.x = 0.5
        smoothMouse.y = 0.5
        smoothTint[0] = tTint[0]
        smoothTint[1] = tTint[1]
        smoothTint[2] = tTint[2]
        smoothTintAmt = targetTintAmtRef.current
        nightVal = targetNight
        wordmarkMoving = false
      } else {
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * Math.min(1, dt * 7.0)
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * Math.min(1, dt * 7.0)

        for (let i = 0; i < 3; i++) {
          smoothTint[i] += (tTint[i] - smoothTint[i]) * Math.min(1, dt * 5.0)
        }
        smoothTintAmt +=
          (targetTintAmtRef.current - smoothTintAmt) * Math.min(1, dt * 5.0)

        wordmarkMoving = stepWordmarkSprings(
          letters,
          targetMouse.x,
          isHovered,
          dt
        )
        if (wordmarkMoving) {
          renderWordmark()
        }

        const diff = targetNight - nightVal
        nightVal =
          Math.abs(diff) > 0.001
            ? nightVal + Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.9)
            : targetNight
      }

      if (nightVal < 0.99 && kiteCtx) {
        if (showKitesRef.current) {
          kiteCleared = false
          kiteCtx.setTransform(FX_SCALE, 0, 0, FX_SCALE, 0, 0)
          drawDayKitesScene(
            kiteCtx,
            sceneFxState,
            tSec,
            dt,
            smoothMouse,
            isHovered
          )
          updateCanvasTexture(gl, gl.TEXTURE3, kiteTex, kiteCanvas)
        } else if (!kiteCleared) {
          kiteCleared = true
          kiteCtx.setTransform(FX_SCALE, 0, 0, FX_SCALE, 0, 0)
          kiteCtx.clearRect(0, 0, FX_BASE_WIDTH, FX_BASE_HEIGHT)
          updateCanvasTexture(gl, gl.TEXTURE3, kiteTex, kiteCanvas)
        }
      }

      if (nightVal > 0.01 && nightFxCtx) {
        if (showNightLanternsRef.current) {
          nightFxCleared = false
          nightFxCtx.setTransform(FX_SCALE, 0, 0, FX_SCALE, 0, 0)
          drawNightLanternsScene(nightFxCtx, sceneFxState, tSec, dt)
          updateCanvasTexture(gl, gl.TEXTURE4, nightFxTex, nightFxCanvas)
        } else if (!nightFxCleared) {
          nightFxCleared = true
          nightFxCtx.setTransform(FX_SCALE, 0, 0, FX_SCALE, 0, 0)
          nightFxCtx.clearRect(0, 0, FX_BASE_WIDTH, FX_BASE_HEIGHT)
          updateCanvasTexture(gl, gl.TEXTURE4, nightFxTex, nightFxCanvas)
        }
      }

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, bgTex)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, maskTex)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, textTex)
      gl.activeTexture(gl.TEXTURE3)
      gl.bindTexture(gl.TEXTURE_2D, kiteTex)
      gl.activeTexture(gl.TEXTURE4)
      gl.bindTexture(gl.TEXTURE_2D, nightFxTex)

      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform1f(uTime, tSec)
      gl.uniform2f(uMouse, smoothMouse.x, smoothMouse.y)
      gl.uniform1f(uNight, nightVal)
      gl.uniform1f(uGridSize, Math.max(1, dotSizeRef.current * renderScale))
      gl.uniform3f(uThemeTint, smoothTint[0], smoothTint[1], smoothTint[2])
      gl.uniform1f(uTintAmt, smoothTintAmt)
      gl.uniform1f(uShowFireflies, showNightLanternsRef.current ? 1.0 : 0.0)

      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 6)

      if (!notifiedReady && loadedTextures >= 2) {
        notifiedReady = true
        setReadyAssetKey(assetKey)
      }

      if (!prefersReducedMotion) {
        scheduleFrame()
      }
    }

    const handleVisibilityChange = () => {
      isPageHidden = document.hidden
      if (isPageHidden) {
        if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      } else if (isVisible && !disposed) {
        lastRenderTime = performance.now()
        forceRender = true
        scheduleFrame()
      }
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches
      if (prefersReducedMotion) {
        if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
        forceRender = true
        scheduleFrame()
      } else if (isVisible && !isPageHidden && !disposed) {
        lastRenderTime = performance.now()
        scheduleFrame()
      }
    }

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0]
              if (!entry) return
              isVisible = entry.isIntersecting
              if (isVisible && !isPageHidden && !disposed) {
                lastRenderTime = performance.now()
                forceRender = true
                scheduleFrame()
              } else if (!isVisible && rafId) {
                cancelAnimationFrame(rafId)
                rafId = 0
              }
            },
            { rootMargin: "40px" }
          )
        : null

    document.addEventListener("visibilitychange", handleVisibilityChange)
    motionQuery?.addEventListener("change", handleMotionChange)
    intersectionObserver?.observe(stageEl)
    scheduleFrame()

    return () => {
      disposed = true
      requestStaticRenderRef.current = null
      if (rafId) cancelAnimationFrame(rafId)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      motionQuery?.removeEventListener("change", handleMotionChange)
      intersectionObserver?.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener("resize", resize)
      stageEl.removeEventListener("pointerenter", handlePointerMove)
      stageEl.removeEventListener("pointermove", handlePointerMove)
      stageEl.removeEventListener("pointerleave", handlePointerLeave)
      gl.deleteTexture(bgTex)
      gl.deleteTexture(maskTex)
      gl.deleteTexture(textTex)
      gl.deleteTexture(kiteTex)
      gl.deleteTexture(nightFxTex)
      gl.deleteBuffer(vbo)
      gl.deleteProgram(prog)
    }
  }, [wordmark, backgroundImage, maskImage, assetKey])

  return (
    <div className={cn("relative w-full", className)}>
      <div
        ref={stageRef}
        className={cn(
          "relative aspect-[16/8.2] min-h-[280px] w-full cursor-pointer overflow-hidden select-none",
          stageClassName
        )}
      >
        {/* Immediate SSR poster so frame 0 shows the landscape instead of a black box */}
        <img
          src={backgroundImage}
          alt="Vietnamese countryside panorama"
          loading="lazy"
          decoding="async"
          aria-hidden={isCanvasReady}
          className={cn(
            "editorial-footer-poster pointer-events-none absolute inset-0 block h-full w-full object-cover transition-opacity duration-500",
            isCanvasReady ? "opacity-0" : "opacity-100"
          )}
        />

        {!webglFailed && (
          <canvas
            ref={canvasRef}
            className={cn(
              "relative z-[1] block h-full w-full transition-opacity duration-500",
              isCanvasReady ? "opacity-100" : "opacity-0"
            )}
          />
        )}

        {topFadeHeight > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10"
            style={{
              height: `${topFadeHeight}px`,
              background: `linear-gradient(to bottom, ${
                useEditorialTheme ? "var(--p-bg)" : "var(--background)"
              } 0%, transparent 100%)`,
            }}
          />
        )}

        {showControls && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-center justify-between bg-gradient-to-t from-black/65 via-black/25 to-transparent px-5 py-2.5 text-[10px] text-white/85 sm:px-8 sm:text-[11px]">
            <span className="font-mono drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              {isNight ? nightCaption : dayCaption}
            </span>

            <button
              type="button"
              onClick={() =>
                setNightOverride({ base: baseIsNight, value: !isNight })
              }
              className="pointer-events-auto cursor-pointer rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] text-white transition hover:bg-black/70"
            >
              {isNight ? "☾ Night" : "☀ Day"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
