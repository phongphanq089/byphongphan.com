import { ArrowUpRight } from "lucide-react"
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

const HERO_WORKS = [
  {
    value: "saigon-monolith",
    code: "01",
    title: "Saigon Monolith",
    location: "Ho Chi Minh City",
    year: "2026",
    summary:
      "Cast-concrete gallery residence shaped around natural monsoon acoustics and filtered daylight.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=85&w=1400&auto=format&fit=crop",
  },
  {
    value: "dalat-ridge",
    code: "02",
    title: "Da Lat Ridge",
    location: "Lam Dong Highlands",
    year: "2025",
    summary:
      "Charred pine pavilion cantilevered quietly above misty highland terraces.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=85&w=1400&auto=format&fit=crop",
  },
  {
    value: "hanoi-atrium",
    code: "03",
    title: "Hanoi Atrium",
    location: "Tay Ho District",
    year: "2025",
    summary:
      "Inward-facing courtyard sanctuary with louvered timber screens and still water basins.",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=85&w=1400&auto=format&fit=crop",
  },
  {
    value: "hue-pavilion",
    code: "04",
    title: "Hue Pavilion",
    location: "Perfume River",
    year: "2024",
    summary:
      "Adaptive-reuse studio bathed in diffused northern skylight and raw basalt stone.",
    image:
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=85&w=1400&auto=format&fit=crop",
  },
  {
    value: "cam-ranh-cliff",
    code: "05",
    title: "Cam Ranh Cliff",
    location: "Khanh Hoa Coast",
    year: "2024",
    summary: "Limestone terraces stepped cleanly along coastal granite ridges.",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=85&w=1400&auto=format&fit=crop",
  },
  {
    value: "sapa-terrace",
    code: "06",
    title: "Sapa Terrace",
    location: "Lao Cai Ridge",
    year: "2023",
    summary:
      "Insulated glass-and-steel shelter engineered for high-altitude cloud lines.",
    image:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=85&w=1400&auto=format&fit=crop",
  },
]

export function RulerWheelHeroBanner() {
  const [activeWork, setActiveWork] = useState(HERO_WORKS[1])

  return (
    <div className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-border bg-black text-white shadow-lg">
      {/* Full-Bleed Background Photography */}
      <div className="absolute inset-0">
        <img
          alt={activeWork.title}
          className="h-full w-full object-cover transition-opacity duration-500"
          key={activeWork.value}
          src={activeWork.image}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
      </div>

      {/* Foreground Content + Floating Radial Wheel */}
      <div className="relative z-10 grid min-h-[420px] grid-cols-1 items-end gap-6 p-6 sm:min-h-[460px] sm:grid-cols-[1fr_290px] sm:items-center sm:p-10">
        {/* Left Editorial Hero Copy */}
        <div className="flex max-w-md flex-col gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-white/70 uppercase">
            <span>{activeWork.code} / 06</span>
            <span>—</span>
            <span>{activeWork.location}</span>
          </div>

          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
            {activeWork.title}
          </h2>

          <p className="text-sm leading-relaxed text-white/75">
            {activeWork.summary}
          </p>

          <div className="pt-2">
            <Button
              className="border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white hover:text-black"
              shape="pill"
              size="sm"
              variant="outline"
            >
              Explore Case Study
              <ArrowUpRight />
            </Button>
          </div>
        </div>

        {/* Right Floating Radial Dial Overlay */}
        <div className="h-[260px] sm:h-[360px]">
          <RulerWheelRoot
            activeOffset={16}
            arcStepDeg={8}
            curve="curved"
            defaultValue={activeWork.value}
            onValueChange={(val) => {
              const found = HERO_WORKS.find((item) => item.value === val)
              if (found) setActiveWork(found)
            }}
            radius={420}
            rulerSide="right"
            sound="knob"
            subTicksPerItem={2}
            visibleRange={3.5}
          >
            <RulerWheelViewport className="h-[260px] sm:h-[360px]">
              <RulerWheelScale className="[&>div]:bg-white" />
              <RulerWheelFocusIndicator
                className="text-white"
                variant="needle"
              />
              <RulerWheelList aria-label="Featured architectural works">
                {HERO_WORKS.map((work) => (
                  <RulerWheelItem key={work.value} value={work.value}>
                    <RulerWheelItemContent>
                      <span className="truncate text-sm font-medium tracking-tight text-white/55 transition-colors group-hover:text-white/85 group-data-active:text-white">
                        {work.title}
                      </span>
                    </RulerWheelItemContent>
                    <RulerWheelItemMeta className="text-white/80">
                      {work.year}
                    </RulerWheelItemMeta>
                  </RulerWheelItem>
                ))}
              </RulerWheelList>
            </RulerWheelViewport>
          </RulerWheelRoot>
        </div>
      </div>
    </div>
  )
}

export default RulerWheelHeroBanner
