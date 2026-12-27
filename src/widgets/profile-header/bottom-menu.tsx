import { EqualsIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { ArrowLeftRight, ArrowUpRight, Volume2, VolumeX, X } from "lucide-react"
import { useMemo, useState } from "react"

import type { RulerWheelSide } from "@/registry/animated/ruler-wheel"
import {
  RulerWheelFocusIndicator,
  RulerWheelItem,
  RulerWheelItemCode,
  RulerWheelItemContent,
  RulerWheelList,
  RulerWheelRoot,
  RulerWheelScale,
  RulerWheelViewport,
} from "@/registry/animated/ruler-wheel"
import { MAIN_NAV_ITEMS } from "@/shared/config"
import { Button } from "@/shared/ui/core/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/core/sheet"
import { openCommandMenu } from "@/widgets/command-menu"

const NAV_ITEMS = MAIN_NAV_ITEMS.filter((item) => item.badge !== "COMING_SOON")

const BottomMenu = () => {
  const navigate = useNavigate()
  const currentPath = useRouterState({
    select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname,
  })
  const [open, setOpen] = useState(false)
  const [thumbSide, setThumbSide] = useState<RulerWheelSide>("right")
  const [muted, setMuted] = useState(false)

  const activeLink = useMemo(() => {
    const matched = NAV_ITEMS.find((item) =>
      item.link === "/"
        ? currentPath === "/"
        : currentPath.startsWith(item.link)
    )
    return matched?.link ?? NAV_ITEMS[0]?.link ?? "/"
  }, [currentPath])

  const handleNavigate = (link: string) => {
    setOpen(false)
    navigate({ to: link })
  }

  return (
    <nav
      aria-label="Mobile quick actions"
      className="inline-flex h-10 items-center rounded-lg border border-border bg-popover/95 text-popover-foreground shadow-lg backdrop-blur-md @[540px]:hidden"
    >
      <button
        type="button"
        onClick={() => openCommandMenu()}
        aria-label="Search"
        className="inline-flex h-full cursor-pointer items-center gap-2 rounded-l-xl px-3.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MagnifyingGlassIcon className="size-4 shrink-0" />
        <span className="whitespace-nowrap">Search...</span>
      </button>

      <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <button
              type="button"
              aria-label="Navigation menu"
              className="inline-flex h-full cursor-pointer items-center justify-center rounded-r-xl px-3 text-foreground/85 transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <EqualsIcon className="size-4 shrink-0" weight="bold" />
            </button>
          }
        />

        <SheetContent
          className="inset-0! h-[100dvh]! w-screen! max-w-none! gap-0 border-0! bg-background/88 p-0 shadow-none! backdrop-blur-xl data-[side=bottom]:translate-y-0!"
          showCloseButton={false}
          side="bottom"
        >
          <div className="flex items-center justify-center px-6 pt-6 pb-2">
            <SheetTitle className="font-mono text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Navigation
            </SheetTitle>
          </div>

          <div className="flex flex-1 items-center px-2">
            <RulerWheelRoot
              activationMode="instant"
              activeOffset={18}
              arcStepDeg={14}
              className="w-full"
              curve="curved"
              defaultValue={activeLink}
              infinite
              key={`${activeLink}-${thumbSide}`}
              onSelect={(value) => handleNavigate(value)}
              radius={280}
              rulerSide={thumbSide}
              sound={muted ? false : "knob"}
              subTicksPerItem={4}
              visibleRange={2.8}
            >
              <RulerWheelViewport className="h-[68dvh] rounded-none">
                <RulerWheelScale showSpine />
                <RulerWheelFocusIndicator variant="needle" />
                <RulerWheelList aria-label="Site navigation wheel">
                  {NAV_ITEMS.map((item, idx) => (
                    <RulerWheelItem key={item.id} value={item.link}>
                      <RulerWheelItemCode className="text-xs sm:text-xs">
                        {String(idx + 1).padStart(2, "0")}
                      </RulerWheelItemCode>
                      <RulerWheelItemContent>
                        <div className="flex items-center gap-2.5 whitespace-nowrap">
                          <span className="truncate text-3xl font-medium tracking-[-0.03em] text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-data-active:font-semibold group-data-active:text-foreground">
                            {item.title}
                          </span>
                          <ArrowUpRight className="size-5 shrink-0 text-foreground opacity-0 transition-opacity duration-150 group-data-active:opacity-100" />
                        </div>
                      </RulerWheelItemContent>
                    </RulerWheelItem>
                  ))}
                </RulerWheelList>
              </RulerWheelViewport>
            </RulerWheelRoot>
          </div>

          <div className="flex flex-col items-center gap-3 px-6 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
            <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Drag to spin · Tap to open
            </span>

            <div className="inline-flex items-center gap-1 rounded-full border border-border bg-popover/90 p-1 shadow-lg backdrop-blur-md">
              <Button
                aria-label={`Switch ruler to ${thumbSide === "right" ? "left" : "right"} side`}
                className="rounded-full!"
                onClick={() =>
                  setThumbSide((s) => (s === "right" ? "left" : "right"))
                }
                size="icon-sm"
                variant="ghost"
              >
                <ArrowLeftRight />
              </Button>
              <Button
                aria-label={
                  muted ? "Unmute tactile sound" : "Mute tactile sound"
                }
                className="rounded-full!"
                onClick={() => setMuted((m) => !m)}
                size="icon-sm"
                variant="ghost"
              >
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
              <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
              <SheetClose
                render={
                  <Button
                    aria-label="Close navigation menu"
                    className="rounded-full!"
                    size="icon-sm"
                    variant="default"
                  >
                    <X />
                  </Button>
                }
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  )
}

export default BottomMenu
