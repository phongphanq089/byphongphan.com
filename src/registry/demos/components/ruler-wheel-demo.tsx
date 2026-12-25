import { Volume2, VolumeX } from "lucide-react"
import { useState } from "react"

import {
  RulerWheelFocusIndicator,
  RulerWheelItem,
  RulerWheelItemCode,
  RulerWheelItemContent,
  RulerWheelItemMeta,
  RulerWheelList,
  RulerWheelRoot,
  RulerWheelScale,
  RulerWheelViewport,
} from "@/registry/animated/ruler-wheel"
import { Button } from "@/registry/ui/button"

const RELEASES = [
  {
    value: "v4.2",
    version: "v4.2",
    title: "Vernier Wheel Physics",
    date: "DEC 2026",
  },
  {
    value: "v4.1",
    version: "v4.1",
    title: "Button Shape Tokens",
    date: "NOV 2026",
  },
  {
    value: "v4.0",
    version: "v4.0",
    title: "Base UI Foundation",
    date: "OCT 2026",
  },
  {
    value: "v3.8",
    version: "v3.8",
    title: "Liquid Glass Controls",
    date: "SEP 2026",
  },
  {
    value: "v3.6",
    version: "v3.6",
    title: "Precision Time Dial",
    date: "AUG 2026",
  },
  {
    value: "v3.4",
    version: "v3.4",
    title: "macOS Toast Deck",
    date: "JUL 2026",
  },
  {
    value: "v3.2",
    version: "v3.2",
    title: "Editorial Grid",
    date: "JUN 2026",
  },
  {
    value: "v3.0",
    version: "v3.0",
    title: "Monochrome System",
    date: "MAY 2026",
  },
]

const STUDIO_WORKS = [
  {
    value: "/works/saigon-concrete",
    title: "Saigon Concrete",
    location: "Ho Chi Minh City",
    year: "2026",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=900&auto=format&fit=crop",
  },
  {
    value: "/works/dalat-timber",
    title: "Da Lat Timber",
    location: "Lam Dong Highlands",
    year: "2025",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=900&auto=format&fit=crop",
  },
  {
    value: "/works/hanoi-courtyard",
    title: "Hanoi Courtyard",
    location: "Tay Ho District",
    year: "2025",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=900&auto=format&fit=crop",
  },
  {
    value: "/works/hue-pavilion",
    title: "Hue Pavilion",
    location: "Perfume River",
    year: "2024",
    image:
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=900&auto=format&fit=crop",
  },
  {
    value: "/works/cam-ranh-cliff",
    title: "Cam Ranh Cliff",
    location: "Khanh Hoa Coast",
    year: "2024",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=900&auto=format&fit=crop",
  },
  {
    value: "/works/sapa-terrace",
    title: "Sapa Terrace",
    location: "Lao Cai Ridge",
    year: "2023",
    image:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=900&auto=format&fit=crop",
  },
]

export function RulerWheelDemo() {
  const [preset, setPreset] = useState<"changelog" | "studio">("changelog")
  const [muted, setMuted] = useState(false)
  const [activeWork, setActiveWork] = useState(STUDIO_WORKS[2])
  const [openedWork, setOpenedWork] = useState<string | null>(null)

  return (
    <div className="flex w-full flex-col items-center gap-6 px-3 py-6 sm:px-6">
      {preset === "changelog" ? (
        <div className="w-full max-w-md">
          <RulerWheelRoot
            activeOffset={20}
            arcStepDeg={7.5}
            curve="curved"
            defaultValue="v4.2"
            radius={420}
            rulerSide="left"
            sound={muted ? false : "knob"}
            subTicksPerItem={3}
            visibleRange={5.5}
          >
            <RulerWheelViewport className="h-[380px]">
              <RulerWheelScale />
              <RulerWheelFocusIndicator variant="needle" />
              <RulerWheelList aria-label="System release timeline">
                {RELEASES.map((release) => (
                  <RulerWheelItem key={release.value} value={release.value}>
                    <RulerWheelItemCode>{release.version}</RulerWheelItemCode>
                    <RulerWheelItemContent title={release.title} />
                    <RulerWheelItemMeta>{release.date}</RulerWheelItemMeta>
                  </RulerWheelItem>
                ))}
              </RulerWheelList>
            </RulerWheelViewport>
          </RulerWheelRoot>
        </div>
      ) : (
        <div className="grid w-full max-w-2xl grid-cols-1 items-center gap-6 sm:grid-cols-[220px_1fr] sm:gap-10">
          <div className="mx-auto flex w-full max-w-[220px] flex-col gap-2">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-border bg-muted">
              <img
                alt={activeWork.title}
                className="h-full w-full object-cover transition-opacity duration-300"
                key={activeWork.value}
                src={activeWork.image}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate font-medium text-foreground">
                {activeWork.location}
              </span>
              <span className="shrink-0 font-mono text-[11px]">
                {openedWork === activeWork.value ? "Opened" : activeWork.year}
              </span>
            </div>
          </div>

          <RulerWheelRoot
            activeOffset={12}
            arcStepDeg={11}
            curve="curved"
            defaultValue={activeWork.value}
            onSelect={(val) => setOpenedWork(val)}
            onValueChange={(val) => {
              const found = STUDIO_WORKS.find((item) => item.value === val)
              if (found) setActiveWork(found)
            }}
            radius={340}
            rulerSide="left"
            sound={muted ? false : "wheel"}
            visibleRange={3.5}
          >
            <RulerWheelViewport className="h-[340px]">
              <RulerWheelFocusIndicator variant="bracket" />
              <RulerWheelList aria-label="Studio architectural works">
                {STUDIO_WORKS.map((work) => (
                  <RulerWheelItem
                    key={work.value}
                    preventDefaultNavigation
                    render={<a href={work.value} />}
                    value={work.value}
                  >
                    <RulerWheelItemContent title={work.title} />
                    <RulerWheelItemMeta>{work.year}</RulerWheelItemMeta>
                  </RulerWheelItem>
                ))}
              </RulerWheelList>
            </RulerWheelViewport>
          </RulerWheelRoot>
        </div>
      )}

      {/* Minimal Control Strip */}
      <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card p-1">
        <Button
          onClick={() => setPreset("changelog")}
          size="xs"
          variant={preset === "changelog" ? "default" : "ghost"}
        >
          Release Log
        </Button>
        <Button
          onClick={() => setPreset("studio")}
          size="xs"
          variant={preset === "studio" ? "default" : "ghost"}
        >
          Studio Works
        </Button>
        <div className="mx-0.5 h-3.5 w-px bg-border" />
        <Button
          aria-label={muted ? "Unmute tactile sound" : "Mute tactile sound"}
          onClick={() => setMuted((m) => !m)}
          size="icon-xs"
          variant="ghost"
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </Button>
      </div>
    </div>
  )
}

export default RulerWheelDemo
