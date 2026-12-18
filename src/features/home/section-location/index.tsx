import { useInView } from "motion/react"
import { lazy, Suspense, useRef } from "react"

import { cn } from "@/shared/lib/utils"
import TextBurnNeon from "@/shared/ui/animation/text-burn-neon"

import { PhongPhanSignature } from "../components/phong-phan-signature"

const LazyMapVietnamese = lazy(() => import("./map"))

function MapPlaceholder() {
  return (
    <div aria-label="Loading Vietnam map" className="w-full bg-transparent">
      <div className="flex items-center justify-between border-b border-border px-5 py-2.5">
        <span className="font-mono text-[11px] text-foreground/75">
          Ninh Hoà, Vietnam • 12.49°N, 109.13°E
        </span>
      </div>
      <div className="relative flex h-[280px] w-full flex-col items-center justify-center gap-2 sm:h-[320px]">
        <span className="font-mono text-[11px] tracking-wider text-foreground/75 uppercase">
          Initializing spatial canvas...
        </span>
      </div>
    </div>
  )
}

export interface SectionLocationProps {
  className?: string
}

export function SectionLocation({ className }: SectionLocationProps) {
  const mapStageRef = useRef<HTMLDivElement>(null)
  const isMapInView = useInView(mapStageRef, {
    once: true,
    margin: "300px 0px",
  })

  return (
    <section id="vietnam-map" className={cn("relative", className)}>
      {/* Band 1: Section Header (flush to container edges) */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border px-5 py-5">
        <div className="space-y-1.5">
          <h2 className="home-section-title text-foreground">
            <TextBurnNeon>LOCATION</TextBurnNeon>
          </h2>
          <p className="home-section-desc max-w-xl">
            Based in Ninh Hoà, Khánh Hoà — working remotely across timezones.
          </p>
        </div>

        <span className="font-mono text-xs text-foreground/75 tabular-nums">
          12.49°N, 109.13°E
        </span>
      </div>

      {/* Band 2: Interactive Vietnam Map (lazy-loaded near viewport) */}
      <div ref={mapStageRef}>
        {isMapInView ? (
          <Suspense fallback={<MapPlaceholder />}>
            <LazyMapVietnamese />
          </Suspense>
        ) : (
          <MapPlaceholder />
        )}
      </div>

      {/* Band 3: SIGNED Flourish */}
      <div className="flex items-center justify-end gap-5 border-t border-border px-5 py-8 select-none sm:py-10">
        <span className="font-mono text-[10px] tracking-widest whitespace-nowrap text-foreground/70 uppercase">
          SIGNED
        </span>
        <div className="w-16 border-b border-border sm:w-20" />
        <PhongPhanSignature className="h-14 w-auto text-foreground sm:h-16" />
      </div>
    </section>
  )
}

export default SectionLocation
