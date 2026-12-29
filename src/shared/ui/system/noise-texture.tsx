import { type ComponentProps, useMemo } from "react"

import { cn } from "@/shared/lib/utils"

export interface NoiseTextureProps extends ComponentProps<"div"> {
  /** Extra classes merged onto the root `div` element. */
  className?: string
  /**
   * `baseFrequency` for `feTurbulence`; higher values yield finer-grained noise.
   * @default 0.85
   */
  frequency?: number
  /**
   * `numOctaves` for `feTurbulence`; more octaves add detail at smaller scales.
   * @default 3
   */
  octaves?: number
  /**
   * Linear slope on each channel after desaturation; adjusts contrast of the noise.
   * @default 0.45
   */
  slope?: number
  /**
   * Opacity of the filled noise layer (`rect`) inside the SVG tile.
   * @default 0.5
   */
  noiseOpacity?: number
  /**
   * Width/height in CSS pixels of the seamless tiled SVG noise pattern.
   * Smaller tiles rasterize at native DPR instead of full-viewport filter downscaling.
   * @default 180
   */
  tileSize?: number
}

function buildNoiseTileDataUri({
  frequency,
  octaves,
  slope,
  noiseOpacity,
  tileSize,
}: {
  frequency: number
  octaves: number
  slope: number
  noiseOpacity: number
  tileSize: number
}): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tileSize}" height="${tileSize}" viewBox="0 0 ${tileSize} ${tileSize}"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="${slope}"/><feFuncG type="linear" slope="${slope}"/><feFuncB type="linear" slope="${slope}"/></feComponentTransfer></filter><rect width="${tileSize}" height="${tileSize}" filter="url(#n)" opacity="${noiseOpacity}"/></svg>`

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

export function NoiseTexture({
  className,
  frequency = 0.85,
  octaves = 3,
  slope = 0.45,
  noiseOpacity = 0.5,
  tileSize = 180,
  style,
  ...props
}: NoiseTextureProps) {
  const backgroundImage = useMemo(
    () =>
      buildNoiseTileDataUri({
        frequency,
        octaves,
        slope,
        noiseOpacity,
        tileSize,
      }),
    [frequency, octaves, slope, noiseOpacity, tileSize]
  )

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 size-full bg-repeat opacity-[0.14] select-none dark:opacity-[0.22]",
        className
      )}
      style={{
        backgroundImage,
        backgroundSize: `${tileSize}px ${tileSize}px`,
        ...style,
      }}
      {...props}
    />
  )
}
