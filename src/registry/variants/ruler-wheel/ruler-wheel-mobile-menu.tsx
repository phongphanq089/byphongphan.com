import { ArrowUpRight, Menu, Volume2, VolumeX, X } from "lucide-react"
import { useState } from "react"

import {
  RulerWheelFocusIndicator,
  RulerWheelItem,
  RulerWheelItemCode,
  RulerWheelItemContent,
  RulerWheelList,
  RulerWheelRoot,
  RulerWheelScale,
  RulerWheelViewport,
  type RulerWheelSide,
} from "@/registry/animated/ruler-wheel"
import { Button } from "@/registry/ui/button"

import { PhoneMockup } from "./phone-mockup"

const MOBILE_ROUTES = [
  {
    value: "/work",
    code: "01",
    label: "Work",
    subtitle: "Selected Systems",
    summary:
      "Design engineering case studies across interactive interfaces, motion physics, and web architecture.",
  },
  {
    value: "/studio",
    code: "02",
    label: "Studio",
    subtitle: "Practice & Craft",
    summary:
      "Independent design engineering studio focused on restrained monochrome systems and tactile controls.",
  },
  {
    value: "/journal",
    code: "03",
    label: "Journal",
    subtitle: "Essays & Notes",
    summary:
      "Long-form writing on frame-accurate springs, Web Audio synthesis, and accessible primitives.",
  },
  {
    value: "/components",
    code: "04",
    label: "Components",
    subtitle: "UI Registry",
    summary:
      "Open-source Base UI and Tailwind v4 primitives engineered for 60–120fps mobile interactions.",
  },
  {
    value: "/archive",
    code: "05",
    label: "Archive",
    subtitle: "2021 — 2026",
    summary:
      "Chronological index of experiments, prototypes, and visual studies.",
  },
  {
    value: "/contact",
    code: "06",
    label: "Contact",
    subtitle: "Inquiries",
    summary:
      "Available for selective product architecture, design systems, and interactive frontends.",
  },
]

export function RulerWheelMobileMenu() {
  const [menuOpen, setMenuOpen] = useState(true)
  const [activeRoute, setActiveRoute] = useState(MOBILE_ROUTES[0])
  const [thumbSide, setThumbSide] = useState<RulerWheelSide>("right")
  const [muted, setMuted] = useState(false)

  return (
    <div className="flex w-full flex-col items-center justify-center py-4">
      <PhoneMockup
        topSlot={
          <span className="font-mono text-[9px] tracking-wider uppercase">
            {menuOpen ? "Menu" : activeRoute.label}
          </span>
        }
      >
        {/* Mobile App Header */}
        <header className="relative z-20 flex items-center justify-between border-b border-border/70 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-foreground" />
            <span className="text-xs font-semibold tracking-tight text-foreground">
              PP.STUDIO
            </span>
          </div>

          <Button
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
            size="xs"
            variant={menuOpen ? "secondary" : "outline"}
          >
            {menuOpen ? (
              <>
                <X />
                Close
              </>
            ) : (
              <>
                <Menu />
                Menu
              </>
            )}
          </Button>
        </header>

        {/* Active Page Content Underneath */}
        <main className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-3">
            <span className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
              {activeRoute.code} — {activeRoute.subtitle}
            </span>
            <h3 className="text-2xl font-semibold tracking-tight text-foreground">
              {activeRoute.label}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {activeRoute.summary}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-3.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Current Route</span>
              <span className="font-mono text-foreground">
                {activeRoute.value}
              </span>
            </div>
            <Button
              className="mt-3 w-full"
              onClick={() => setMenuOpen(true)}
              size="sm"
              variant="outline"
            >
              Open Thumb Wheel Menu
            </Button>
          </div>
        </main>

        {/* Full-Bleed Mobile Thumb Navigation Overlay */}
        {menuOpen ? (
          <div className="absolute inset-x-0 top-[49px] bottom-0 z-10 flex flex-col bg-background">
            <div className="flex-1 overflow-hidden px-2">
              <RulerWheelRoot
                activeOffset={16}
                arcStepDeg={9}
                curve="curved"
                defaultValue={activeRoute.value}
                onSelect={(val) => {
                  const found = MOBILE_ROUTES.find((r) => r.value === val)
                  if (found) setActiveRoute(found)
                  setMenuOpen(false)
                }}
                radius={360}
                rulerSide={thumbSide}
                sound={muted ? false : "knob"}
                subTicksPerItem={3}
                visibleRange={3.5}
              >
                <RulerWheelViewport className="h-[445px]">
                  <RulerWheelScale />
                  <RulerWheelFocusIndicator variant="needle" />
                  <RulerWheelList aria-label="Mobile thumb navigation">
                    {MOBILE_ROUTES.map((route) => (
                      <RulerWheelItem
                        key={route.value}
                        preventDefaultNavigation
                        render={<a href={route.value} />}
                        value={route.value}
                      >
                        <RulerWheelItemCode>{route.code}</RulerWheelItemCode>
                        <RulerWheelItemContent>
                          <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="truncate text-lg font-medium tracking-tight text-muted-foreground/70 transition-colors group-hover:text-foreground group-data-active:text-foreground">
                              {route.label}
                            </span>
                            <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-data-active:opacity-100" />
                          </div>
                          <span className="truncate text-[11px] text-muted-foreground/60">
                            {route.subtitle}
                          </span>
                        </RulerWheelItemContent>
                      </RulerWheelItem>
                    ))}
                  </RulerWheelList>
                </RulerWheelViewport>
              </RulerWheelRoot>
            </div>

            {/* Thumb Reach & Sound Footer */}
            <div className="flex items-center justify-between border-t border-border/70 px-4 py-2.5">
              <div className="flex items-center gap-1">
                <Button
                  onClick={() => setThumbSide("left")}
                  size="xs"
                  variant={thumbSide === "left" ? "default" : "ghost"}
                >
                  Left Thumb
                </Button>
                <Button
                  onClick={() => setThumbSide("right")}
                  size="xs"
                  variant={thumbSide === "right" ? "default" : "ghost"}
                >
                  Right Thumb
                </Button>
              </div>
              <Button
                aria-label={muted ? "Unmute sound" : "Mute sound"}
                onClick={() => setMuted((m) => !m)}
                size="icon-xs"
                variant="ghost"
              >
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
            </div>
          </div>
        ) : null}
      </PhoneMockup>
    </div>
  )
}

export default RulerWheelMobileMenu
