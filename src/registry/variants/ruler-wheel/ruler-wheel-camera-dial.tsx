import { Aperture } from "lucide-react"
import { useState } from "react"

import {
  RulerWheelFocusIndicator,
  RulerWheelItem,
  RulerWheelItemContent,
  RulerWheelItemMeta,
  RulerWheelList,
  RulerWheelRoot,
  RulerWheelScale,
  RulerWheelViewport,
} from "@/registry/animated/ruler-wheel"
import { Button } from "@/registry/ui/button"

const FOCAL_LENGTHS = [
  {
    value: "24mm",
    focal: "24mm",
    aperture: "f/1.4",
    shutter: "1/500s",
    iso: "ISO 100",
    cropScale: 1,
  },
  {
    value: "28mm",
    focal: "28mm",
    aperture: "f/2.0",
    shutter: "1/400s",
    iso: "ISO 100",
    cropScale: 0.88,
  },
  {
    value: "35mm",
    focal: "35mm",
    aperture: "f/1.4",
    shutter: "1/250s",
    iso: "ISO 160",
    cropScale: 0.76,
  },
  {
    value: "50mm",
    focal: "50mm",
    aperture: "f/1.2",
    shutter: "1/200s",
    iso: "ISO 200",
    cropScale: 0.62,
  },
  {
    value: "85mm",
    focal: "85mm",
    aperture: "f/1.4",
    shutter: "1/160s",
    iso: "ISO 320",
    cropScale: 0.48,
  },
  {
    value: "135mm",
    focal: "135mm",
    aperture: "f/1.8",
    shutter: "1/125s",
    iso: "ISO 400",
    cropScale: 0.36,
  },
]

export function RulerWheelCameraDial() {
  const [activeLens, setActiveLens] = useState(FOCAL_LENGTHS[2])
  const [frameCount, setFrameCount] = useState(1)
  const [flashing, setFlashing] = useState(false)

  const handleShutter = () => {
    setFlashing(true)
    setFrameCount((c) => c + 1)
    setTimeout(() => setFlashing(false), 140)
  }

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-[1fr_240px]">
      {/* Left Optical Viewfinder */}
      <div className="relative flex min-h-[290px] flex-col justify-between border-b border-border bg-background p-5 sm:border-r sm:border-b-0">
        <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
          <span>OPTICAL VIEWFINDER</span>
          <span className="text-foreground">
            FRAME {String(frameCount).padStart(3, "0")}
          </span>
        </div>

        {/* Optical Frame-Line Reticle */}
        <div className="relative my-4 flex flex-1 items-center justify-center">
          <div
            className={
              flashing
                ? "relative flex h-36 w-52 items-center justify-center border border-foreground bg-foreground/15 transition-colors duration-75"
                : "relative flex h-36 w-52 items-center justify-center border border-border/60 bg-muted/20 transition-colors duration-150"
            }
          >
            {/* Dynamic Crop Frame */}
            <div
              className="relative flex h-full w-full items-center justify-center border border-foreground/75 transition-transform duration-300 ease-out"
              style={{ transform: `scale(${activeLens.cropScale})` }}
            >
              <span className="font-mono text-lg font-semibold tracking-tight text-foreground">
                {activeLens.focal}
              </span>
            </div>

            {/* Center Crosshair */}
            <span className="pointer-events-none absolute h-3 w-px bg-foreground/30" />
            <span className="pointer-events-none absolute h-px w-3 bg-foreground/30" />
          </div>
        </div>

        {/* Exposure Telemetry & Shutter */}
        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <span>{activeLens.aperture}</span>
            <span>{activeLens.shutter}</span>
            <span>{activeLens.iso}</span>
          </div>

          <Button onClick={handleShutter} size="xs" variant="outline">
            <Aperture />
            Shutter
          </Button>
        </div>
      </div>

      {/* Right Precision Linear Lens Dial */}
      <div className="flex flex-col justify-center bg-card p-3">
        <RulerWheelRoot
          activeOffset={14}
          curve="flat"
          defaultValue="35mm"
          infinite={false}
          itemSpacing={44}
          onValueChange={(val) => {
            const found = FOCAL_LENGTHS.find((l) => l.value === val)
            if (found) setActiveLens(found)
          }}
          rulerSide="left"
          sound="camera"
          subTicksPerItem={4}
          visibleRange={3}
        >
          <RulerWheelViewport className="h-[260px]">
            <RulerWheelScale />
            <RulerWheelFocusIndicator variant="needle" />
            <RulerWheelList aria-label="Camera focal length dial">
              {FOCAL_LENGTHS.map((lens) => (
                <RulerWheelItem key={lens.value} value={lens.value}>
                  <RulerWheelItemContent>
                    <span className="font-mono text-base font-medium text-muted-foreground/65 transition-colors group-hover:text-foreground group-data-active:font-semibold group-data-active:text-foreground">
                      {lens.focal}
                    </span>
                  </RulerWheelItemContent>
                  <RulerWheelItemMeta>{lens.aperture}</RulerWheelItemMeta>
                </RulerWheelItem>
              ))}
            </RulerWheelList>
          </RulerWheelViewport>
        </RulerWheelRoot>
      </div>
    </div>
  )
}

export default RulerWheelCameraDial
