import { Menu, Volume2, VolumeX, X } from "lucide-react"
import { useState } from "react"

import {
  RulerWheelFocusIndicator,
  RulerWheelItem,
  RulerWheelItemContent,
  RulerWheelList,
  RulerWheelRoot,
  RulerWheelScale,
  RulerWheelViewport,
  type RulerWheelSide,
} from "@/registry/animated/ruler-wheel"
import { Button } from "@/registry/ui/button"
import { Skeleton } from "@/registry/ui/skeleton"

import { PhoneMockup } from "./phone-mockup"

const MOBILE_ROUTES = [
  { value: "/work", label: "Work" },
  { value: "/studio", label: "Studio" },
  { value: "/journal", label: "Journal" },
  { value: "/components", label: "Components" },
  { value: "/archive", label: "Archive" },
  { value: "/contact", label: "Contact" },
]

export function RulerWheelMobileMenu() {
  const [menuOpen, setMenuOpen] = useState(false)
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
        <header className="relative z-20 flex h-12 shrink-0 items-center justify-between border-b border-border/70 bg-background/95 px-4 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-foreground" />
            <span className="text-xs font-semibold tracking-tight text-foreground">
              PP.STUDIO
            </span>
          </div>

          <Button
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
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

        {/* Mobile Skeleton Content */}
        <main className="flex flex-1 flex-col gap-4 overflow-hidden px-4 pt-4 pb-16">
          {/* Active route indicator */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold tracking-tight text-foreground">
              {activeRoute.label}
            </span>
            <Skeleton className="h-5 w-14 animate-none rounded-full border-border/50 bg-muted/60" />
          </div>

          {/* Hero card skeleton */}
          <div className="space-y-2.5">
            <Skeleton className="h-36 w-full animate-none rounded-2xl border-border/50 bg-muted/50" />
            <Skeleton className="h-4 w-3/4 animate-none rounded-md border-border/40 bg-muted/70" />
            <Skeleton className="h-3 w-full animate-none rounded-md border-border/40 bg-muted/45" />
            <Skeleton className="h-3 w-5/6 animate-none rounded-md border-border/40 bg-muted/45" />
          </div>

          {/* Filter pills skeleton */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-16 animate-none rounded-full border-border/50 bg-muted/70" />
            <Skeleton className="h-6 w-20 animate-none rounded-full border-border/40 bg-muted/45" />
            <Skeleton className="h-6 w-14 animate-none rounded-full border-border/40 bg-muted/45" />
          </div>

          {/* Two-column mobile grid skeleton */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Skeleton className="h-24 w-full animate-none rounded-xl border-border/50 bg-muted/50" />
              <Skeleton className="h-3 w-4/5 animate-none rounded-md border-border/40 bg-muted/60" />
              <Skeleton className="h-2.5 w-1/2 animate-none rounded-md border-border/40 bg-muted/40" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-24 w-full animate-none rounded-xl border-border/50 bg-muted/50" />
              <Skeleton className="h-3 w-3/4 animate-none rounded-md border-border/40 bg-muted/60" />
              <Skeleton className="h-2.5 w-2/3 animate-none rounded-md border-border/40 bg-muted/40" />
            </div>
          </div>

          {/* List rows skeleton */}
          <div className="space-y-2.5 pt-1">
            {[0, 1].map((row) => (
              <div
                key={row}
                className="flex items-center gap-3 rounded-xl border border-border/40 bg-card/50 p-2.5"
              >
                <Skeleton className="size-9 shrink-0 animate-none rounded-lg border-border/50 bg-muted/55" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-2/3 animate-none rounded-md border-border/40 bg-muted/60" />
                  <Skeleton className="h-2.5 w-1/2 animate-none rounded-md border-border/40 bg-muted/40" />
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Bottom Mobile Tab / Menu Bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-background via-background/95 to-transparent px-4 pt-6 pb-2.5">
          <div className="pointer-events-auto flex h-11 items-center justify-between rounded-full border border-border/70 bg-card/90 px-4 shadow-sm backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-5 animate-none rounded-full border-border/50 bg-muted/60" />
              <Skeleton className="size-5 animate-none rounded-full border-border/40 bg-muted/40" />
              <Skeleton className="size-5 animate-none rounded-full border-border/40 bg-muted/40" />
            </div>
            <button
              aria-label="Open thumb wheel menu"
              className="flex h-7 items-center gap-1.5 rounded-full bg-foreground px-3 text-[11px] font-medium text-background transition-opacity hover:opacity-90 active:opacity-80"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <Menu className="size-3.5" />
              Menu
            </button>
          </div>
        </div>

        {/* Full-Bleed Mobile Thumb Navigation Overlay */}
        {menuOpen ? (
          <div className="absolute inset-x-0 top-12 bottom-0 z-20 flex flex-col bg-background">
            <div className="min-h-0 flex-1 overflow-hidden px-2">
              <RulerWheelRoot
                activeOffset={16}
                arcStepDeg={9}
                className="h-full"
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
                <RulerWheelViewport className="min-h-0 flex-1">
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
                        <RulerWheelItemContent>
                          <span className="truncate text-xl font-medium tracking-tight text-muted-foreground/70 transition-colors group-hover:text-foreground group-data-active:font-semibold group-data-active:text-foreground">
                            {route.label}
                          </span>
                        </RulerWheelItemContent>
                      </RulerWheelItem>
                    ))}
                  </RulerWheelList>
                </RulerWheelViewport>
              </RulerWheelRoot>
            </div>

            {/* Thumb Reach & Sound Footer */}
            <div className="flex shrink-0 items-center justify-between border-t border-border/70 px-4 py-2.5">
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
