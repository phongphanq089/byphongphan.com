import { Moon, Sun, Volume2, VolumeX, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { EDITORIAL_THEMES } from "@/shared/config/editorial-themes"
import { useTheme } from "@/shared/providers/theme-provider"
import { Button } from "@/shared/ui/core/button"
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/shared/ui/core/drawer"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/core/tabs"

export type EditorialThemeDrawerProps = {
  open: boolean
  onClose: () => void
}

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext
}

export function EditorialThemeDrawer({
  open,
  onClose,
}: EditorialThemeDrawerProps) {
  const { editorialPalette, activeEditorialTheme, setEditorialPalette } =
    useTheme()
  const [activeTab, setActiveTab] = useState<"theme" | "sound">("theme")
  const [soundOn, setSoundOn] = useState(false)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const filterRef = useRef<BiquadFilterNode | null>(null)

  useEffect(() => {
    const ctx = audioCtxRef.current
    const filter = filterRef.current
    if (!ctx || !filter) return
    filter.frequency.setTargetAtTime(
      activeEditorialTheme.isNight ? 240 : 420,
      ctx.currentTime,
      0.35
    )
  }, [activeEditorialTheme.isNight])

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close()
        audioCtxRef.current = null
        gainRef.current = null
        filterRef.current = null
      }
    }
  }, [])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)

    if (next) {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as WindowWithWebkitAudio).webkitAudioContext
        if (!AudioCtx) return

        const ctx = new AudioCtx()
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        let last = 0
        for (let i = 0; i < data.length; i++) {
          last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
          data[i] = last * 1.8
        }

        const src = ctx.createBufferSource()
        src.buffer = buffer
        src.loop = true

        const filter = ctx.createBiquadFilter()
        filter.type = "lowpass"
        filter.frequency.value = activeEditorialTheme.isNight ? 240 : 420

        const gain = ctx.createGain()
        gain.gain.value = 0

        src.connect(filter)
        filter.connect(gain)
        gain.connect(ctx.destination)
        src.start()

        audioCtxRef.current = ctx
        filterRef.current = filter
        gainRef.current = gain
      }

      const ctx = audioCtxRef.current
      const gain = gainRef.current
      if (ctx && gain) {
        void ctx.resume()
        gain.gain.setTargetAtTime(0.08, ctx.currentTime, 0.35)
      }
    } else if (audioCtxRef.current && gainRef.current) {
      gainRef.current.gain.setTargetAtTime(
        0.0,
        audioCtxRef.current.currentTime,
        0.25
      )
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
      position="bottom"
      modal={false}
    >
      <DrawerPopup id="editorial-theme-drawer" hasBackdrop={false} showBar>
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as "theme" | "sound")}
          className="gap-0"
        >
          <DrawerHeader className="flex-row items-center justify-between gap-3 border-b border-border/60 px-5 pt-4 pb-3 sm:px-8">
            <div>
              <DrawerTitle className="text-sm font-semibold">
                Appearance
              </DrawerTitle>
              <DrawerDescription className="sr-only">
                Customize editorial theme palette and ambient sound
              </DrawerDescription>
            </div>

            <div className="flex items-center gap-2">
              <TabsList className="h-8">
                <TabsTrigger value="theme" className="px-2.5 text-xs">
                  Theme
                </TabsTrigger>
                <TabsTrigger value="sound" className="px-2.5 text-xs">
                  <span>Sound</span>
                  {soundOn && (
                    <span
                      className="size-1.5 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                  )}
                </TabsTrigger>
              </TabsList>

              <DrawerClose
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Close appearance drawer"
                  />
                }
              >
                <X className="size-4" />
              </DrawerClose>
            </div>
          </DrawerHeader>

          <DrawerPanel scrollable={false} className="p-5 pt-4 sm:px-8">
            <TabsContent value="theme">
              <div className="flex gap-3.5 overflow-x-auto px-1 py-1.5">
                {EDITORIAL_THEMES.map((t) => {
                  const selected = t.id === editorialPalette
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-label={`Select ${t.name} theme`}
                      aria-pressed={selected}
                      onClick={() => setEditorialPalette(t.id)}
                      className="flex w-[156px] shrink-0 cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-3 text-left transition-transform hover:-translate-y-0.5 sm:w-[168px]"
                      style={{
                        backgroundColor: t.bg,
                        borderColor: t.border,
                        outline: selected ? `1.5px solid ${t.fg}` : undefined,
                        outlineOffset: selected ? "3px" : undefined,
                      }}
                    >
                      <div>
                        <p
                          className="text-[10.5px] leading-[1.32] tracking-[-0.01em]"
                          style={{ color: t.muted }}
                        >
                          <span
                            className="font-editorial float-left mt-0.5 mr-1.5 text-[40px] leading-[0.76] font-black tracking-tight"
                            style={{ color: t.fg }}
                            aria-hidden="true"
                          >
                            P
                          </span>
                          <span className="font-medium" style={{ color: t.fg }}>
                            hong
                          </span>{" "}
                          is a frontend engineer based in Vietnam, crafting{" "}
                          <span className="font-medium" style={{ color: t.fg }}>
                            design systems
                          </span>{" "}
                          and{" "}
                          <span className="font-medium" style={{ color: t.fg }}>
                            web products
                          </span>
                          . Currently at{" "}
                          <span className="font-medium" style={{ color: t.fg }}>
                            SweetSoft
                          </span>
                          .
                        </p>
                        <p
                          className="mt-1.5 line-clamp-3 indent-3.5 text-[10.5px] leading-[1.32] tracking-[-0.01em]"
                          style={{ color: t.muted }}
                        >
                          Building open-source UI primitives, blocks, and
                          interactive tools for the modern web.
                        </p>
                      </div>
                      <div
                        className="mt-2.5 flex items-center justify-between border-t pt-1.5 text-[10px]"
                        style={{ borderColor: t.border, color: t.fg }}
                      >
                        <span className="font-medium capitalize">{t.name}</span>
                        {t.isNight ? (
                          <Moon className="size-3 opacity-80" />
                        ) : (
                          <Sun className="size-3 opacity-80" />
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </TabsContent>

            <TabsContent value="sound">
              <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/40 p-3.5">
                <div>
                  <div className="text-sm font-medium text-foreground">
                    Ambient Quê Hương
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Tiếng gió đồng êm dịu (Day) / tiếng đêm tĩnh lặng (Night)
                  </div>
                </div>
                <Button
                  variant={soundOn ? "default" : "outline"}
                  size="sm"
                  onClick={toggleSound}
                >
                  {soundOn ? (
                    <Volume2 className="size-3.5" />
                  ) : (
                    <VolumeX className="size-3.5" />
                  )}
                  {soundOn ? "Tắt âm thanh" : "Bật âm thanh"}
                </Button>
              </div>
            </TabsContent>
          </DrawerPanel>
        </Tabs>
      </DrawerPopup>
    </Drawer>
  )
}
