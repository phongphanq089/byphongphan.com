import { useEffect, useRef, type ReactNode } from "react"

export interface DeviceMediaProps {
  /** Image URL displayed inside the device screen. Also serves as video poster when `videoSrc` is set. */
  src?: string
  /** URL of a muted, looping screen recording displayed inside the device screen. */
  videoSrc?: string
  /** Play `videoSrc` automatically while in view unless `prefers-reduced-motion` is enabled. */
  autoPlay?: boolean
  /** Interactive HTML/React content layered inside the device screen. */
  children?: ReactNode
}

export function percent(value: number, total: number): string {
  return `${(value / total) * 100}%`
}

/**
 * Generates an SVG path for a rectangle with Apple's continuous superellipse corners.
 */
export function roundedRect(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): string {
  const right = x + width
  const bottom = y + height
  const [a, b, c, d, e, f, g, h] = [
    1.5287, 1.0885, 0.8684, 0.6315, 0.3728, 0.1691, 0.0749, 0,
  ].map((ratio) => ratio * radius)

  return [
    `M${x + a} ${y}H${right - a}`,
    `C${right - b} ${y} ${right - c} ${y + h} ${right - d} ${y + g}`,
    `C${right - e} ${y + f} ${right - f} ${y + e} ${right - g} ${y + d}`,
    `C${right} ${y + c} ${right} ${y + b} ${right} ${y + a}V${bottom - a}`,
    `C${right} ${bottom - b} ${right} ${bottom - c} ${right - g} ${bottom - d}`,
    `C${right - f} ${bottom - e} ${right - e} ${bottom - f} ${right - d} ${bottom - g}`,
    `C${right - c} ${bottom} ${right - b} ${bottom} ${right - a} ${bottom}H${x + a}`,
    `C${x + b} ${bottom} ${x + c} ${bottom} ${x + d} ${bottom - g}`,
    `C${x + e} ${bottom - f} ${x + f} ${bottom - e} ${x + g} ${bottom - d}`,
    `C${x} ${bottom - c} ${x} ${bottom - b} ${x} ${bottom - a}V${y + a}`,
    `C${x} ${y + b} ${x} ${y + c} ${x + g} ${y + d}`,
    `C${x + f} ${y + e} ${x + e} ${y + f} ${x + d} ${y + g}`,
    `C${x + c} ${y} ${x + b} ${y} ${x + a} ${y}Z`,
  ].join("")
}

interface ScreenVideoProps {
  src: string
  poster?: string
  label?: string
  autoPlay: boolean
}

export function ScreenVideo({
  src,
  poster,
  label,
  autoPlay,
}: ScreenVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video || !autoPlay) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false

    const syncPlayback = () => {
      video.controls = motion.matches
      if (!visible || motion.matches) {
        video.pause()
        return
      }
      video.play().catch(() => {
        if (visible) video.controls = true
      })
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false
      syncPlayback()
    })
    observer.observe(video)
    motion.addEventListener("change", syncPlayback)

    return () => {
      visible = false
      observer.disconnect()
      motion.removeEventListener("change", syncPlayback)
      video.pause()
    }
  }, [autoPlay, src])

  return (
    <video
      ref={ref}
      aria-label={label}
      className="absolute inset-0 block size-full object-cover"
      src={src}
      poster={poster}
      preload="metadata"
      controls={!autoPlay}
      loop
      muted
      playsInline
    />
  )
}

interface DeviceScreenMediaProps {
  src?: string
  videoSrc?: string
  autoPlay?: boolean
  label?: string
}

export function DeviceScreenMedia({
  src,
  videoSrc,
  autoPlay = true,
  label,
}: DeviceScreenMediaProps) {
  if (videoSrc) {
    return (
      <ScreenVideo
        src={videoSrc}
        poster={src}
        label={label}
        autoPlay={autoPlay}
      />
    )
  }

  if (src) {
    return (
      <img
        src={src}
        alt=""
        className="absolute inset-0 block size-full max-w-none object-cover object-top"
      />
    )
  }

  return null
}
