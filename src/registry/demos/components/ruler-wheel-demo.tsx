import { RotateCcw, SlidersHorizontal, Volume2, VolumeX } from "lucide-react"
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
import type {
  RulerWheelCurve,
  RulerWheelSide,
  RulerWheelSoundProfile,
} from "@/registry/animated/ruler-wheel"
import { Button } from "@/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import { Switch } from "@/registry/ui/switch"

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

type PresetKey = "changelog" | "studio"
type IndicatorVariant = "needle" | "bracket" | "chevron"
type SoundOption = Exclude<RulerWheelSoundProfile, false>

interface RulerWheelConfig {
  curve: RulerWheelCurve
  rulerSide: RulerWheelSide
  radius: number
  arcStepDeg: number
  itemSpacing: number
  activeOffset: number
  visibleRange: number
  subTicksPerItem: number
  showSpine: boolean
  indicator: IndicatorVariant
  soundProfile: SoundOption
  infinite: boolean
  snap: boolean
}

const PRESET_DEFAULTS: Record<PresetKey, RulerWheelConfig> = {
  changelog: {
    curve: "curved",
    rulerSide: "left",
    radius: 260,
    arcStepDeg: 11.5,
    itemSpacing: 56,
    activeOffset: 18,
    visibleRange: 3.8,
    subTicksPerItem: 4,
    showSpine: true,
    indicator: "needle",
    soundProfile: "knob",
    infinite: true,
    snap: true,
  },
  studio: {
    curve: "curved",
    rulerSide: "left",
    radius: 240,
    arcStepDeg: 12.5,
    itemSpacing: 56,
    activeOffset: 14,
    visibleRange: 3.5,
    subTicksPerItem: 3,
    showSpine: true,
    indicator: "bracket",
    soundProfile: "wheel",
    infinite: true,
    snap: true,
  },
}

function RangeControl({
  id,
  label,
  value,
  min,
  max,
  step,
  suffix = "",
  disabled = false,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  suffix?: string
  disabled?: boolean
  onChange: (value: number) => void
}) {
  return (
    <div
      className={
        disabled ? "flex flex-col gap-1.5 opacity-40" : "flex flex-col gap-1.5"
      }
    >
      <div className="flex items-center justify-between text-xs">
        <label className="text-muted-foreground" htmlFor={id}>
          {label}
        </label>
        <span className="font-mono text-[11px] text-foreground tabular-nums">
          {value}
          {suffix}
        </span>
      </div>
      <input
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-foreground disabled:cursor-not-allowed"
        disabled={disabled}
        id={id}
        max={max}
        min={min}
        onChange={(e) => onChange(Number(e.target.value))}
        step={step}
        type="range"
        value={value}
      />
    </div>
  )
}

export function RulerWheelDemo() {
  const [preset, setPreset] = useState<PresetKey>("changelog")
  const [muted, setMuted] = useState(false)
  const [config, setConfig] = useState<RulerWheelConfig>(
    PRESET_DEFAULTS.changelog
  )
  const [activeWork, setActiveWork] = useState(STUDIO_WORKS[2])
  const [openedWork, setOpenedWork] = useState<string | null>(null)

  const handlePresetChange = (nextPreset: PresetKey) => {
    setPreset(nextPreset)
    setConfig(PRESET_DEFAULTS[nextPreset])
  }

  const updateConfig = <K extends keyof RulerWheelConfig>(
    key: K,
    value: RulerWheelConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }

  const isFlat = config.curve === "flat"

  return (
    <div className="flex w-full flex-col items-center gap-6 px-3 py-6 sm:px-6">
      {preset === "changelog" ? (
        <div className="w-full max-w-xl">
          <RulerWheelRoot
            activeOffset={config.activeOffset}
            arcStepDeg={config.arcStepDeg}
            curve={config.curve}
            defaultValue="v4.2"
            infinite={config.infinite}
            itemSpacing={config.itemSpacing}
            radius={config.radius}
            rulerSide={config.rulerSide}
            snap={config.snap}
            sound={muted ? false : config.soundProfile}
            subTicksPerItem={config.subTicksPerItem}
            visibleRange={config.visibleRange}
          >
            <RulerWheelViewport className="h-[430px] sm:h-[460px]">
              <RulerWheelScale showSpine={config.showSpine} />
              <RulerWheelFocusIndicator variant={config.indicator} />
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
        <div className="grid w-full max-w-2xl grid-cols-1 items-center gap-6 sm:grid-cols-[240px_1fr] sm:gap-10">
          <div className="mx-auto flex w-full max-w-[240px] flex-col gap-2">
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
            activeOffset={config.activeOffset}
            arcStepDeg={config.arcStepDeg}
            curve={config.curve}
            defaultValue={activeWork.value}
            infinite={config.infinite}
            itemSpacing={config.itemSpacing}
            onSelect={(val) => setOpenedWork(val)}
            onValueChange={(val) => {
              const found = STUDIO_WORKS.find((item) => item.value === val)
              if (found) setActiveWork(found)
            }}
            radius={config.radius}
            rulerSide={config.rulerSide}
            snap={config.snap}
            sound={muted ? false : config.soundProfile}
            subTicksPerItem={config.subTicksPerItem}
            visibleRange={config.visibleRange}
          >
            <RulerWheelViewport className="h-[380px]">
              <RulerWheelScale showSpine={config.showSpine} />
              <RulerWheelFocusIndicator variant={config.indicator} />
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
          onClick={() => handlePresetChange("changelog")}
          size="xs"
          variant={preset === "changelog" ? "default" : "ghost"}
        >
          Release Log
        </Button>
        <Button
          onClick={() => handlePresetChange("studio")}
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
        <Popover>
          <PopoverTrigger
            render={
              <Button size="xs" variant="ghost">
                <SlidersHorizontal />
                Customize
              </Button>
            }
          />
          <PopoverContent
            align="center"
            className="w-80"
            side="top"
            sideOffset={10}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <span className="text-sm font-medium text-foreground">
                  Customize
                </span>
                <Button
                  onClick={() => setConfig(PRESET_DEFAULTS[preset])}
                  size="xs"
                  variant="ghost"
                >
                  <RotateCcw />
                  Reset
                </Button>
              </div>

              {/* Curve & Ruler Side */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-muted-foreground">Curve</span>
                  <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-background p-0.5">
                    {(["curved", "flat"] as const).map((mode) => (
                      <Button
                        className="h-6 px-2 capitalize"
                        key={mode}
                        onClick={() => updateConfig("curve", mode)}
                        size="xs"
                        variant={config.curve === mode ? "default" : "ghost"}
                      >
                        {mode}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-muted-foreground">
                    Ruler side
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-background p-0.5">
                    {(["left", "right"] as const).map((side) => (
                      <Button
                        className="h-6 px-2 capitalize"
                        key={side}
                        onClick={() => updateConfig("rulerSide", side)}
                        size="xs"
                        variant={
                          config.rulerSide === side ? "default" : "ghost"
                        }
                      >
                        {side}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sliders */}
              <div className="flex flex-col gap-3">
                <RangeControl
                  disabled={isFlat}
                  id="rw-radius"
                  label="Radius"
                  max={520}
                  min={180}
                  onChange={(v) => updateConfig("radius", v)}
                  step={10}
                  suffix="px"
                  value={config.radius}
                />
                <RangeControl
                  disabled={isFlat}
                  id="rw-arc-step"
                  label="Arc step"
                  max={18}
                  min={4}
                  onChange={(v) => updateConfig("arcStepDeg", v)}
                  step={0.5}
                  suffix="°"
                  value={config.arcStepDeg}
                />
                <RangeControl
                  disabled={!isFlat}
                  id="rw-item-spacing"
                  label="Item spacing"
                  max={76}
                  min={36}
                  onChange={(v) => updateConfig("itemSpacing", v)}
                  step={2}
                  suffix="px"
                  value={config.itemSpacing}
                />
                <RangeControl
                  id="rw-active-offset"
                  label="Active offset"
                  max={32}
                  min={0}
                  onChange={(v) => updateConfig("activeOffset", v)}
                  step={2}
                  suffix="px"
                  value={config.activeOffset}
                />
                <RangeControl
                  id="rw-visible-range"
                  label="Visible range"
                  max={6}
                  min={2.5}
                  onChange={(v) => updateConfig("visibleRange", v)}
                  step={0.5}
                  value={config.visibleRange}
                />
                <RangeControl
                  id="rw-sub-ticks"
                  label="Sub-ticks"
                  max={6}
                  min={1}
                  onChange={(v) => updateConfig("subTicksPerItem", v)}
                  step={1}
                  value={config.subTicksPerItem}
                />
              </div>

              {/* Indicator & Sound */}
              <div className="flex flex-col gap-3 border-t border-border pt-3">
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-muted-foreground">
                    Indicator
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-md border border-border bg-background p-0.5">
                    {(["needle", "bracket", "chevron"] as const).map(
                      (variant) => (
                        <Button
                          className="h-6 px-2 capitalize"
                          key={variant}
                          onClick={() => updateConfig("indicator", variant)}
                          size="xs"
                          variant={
                            config.indicator === variant ? "default" : "ghost"
                          }
                        >
                          {variant}
                        </Button>
                      )
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-muted-foreground">Sound</span>
                  <div className="grid grid-cols-3 gap-1 rounded-md border border-border bg-background p-0.5">
                    {(["knob", "wheel", "camera"] as const).map((profile) => (
                      <Button
                        className="h-6 px-2 capitalize"
                        key={profile}
                        onClick={() => updateConfig("soundProfile", profile)}
                        size="xs"
                        variant={
                          config.soundProfile === profile ? "default" : "ghost"
                        }
                      >
                        {profile}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-col gap-2.5 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <label
                    className="text-xs text-muted-foreground"
                    htmlFor="rw-show-spine"
                  >
                    Show arc spine
                  </label>
                  <Switch
                    checked={config.showSpine}
                    id="rw-show-spine"
                    onCheckedChange={(checked) =>
                      updateConfig("showSpine", checked)
                    }
                    size="sm"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label
                    className="text-xs text-muted-foreground"
                    htmlFor="rw-infinite"
                  >
                    Infinite loop
                  </label>
                  <Switch
                    checked={config.infinite}
                    id="rw-infinite"
                    onCheckedChange={(checked) =>
                      updateConfig("infinite", checked)
                    }
                    size="sm"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label
                    className="text-xs text-muted-foreground"
                    htmlFor="rw-snap"
                  >
                    Snap detent
                  </label>
                  <Switch
                    checked={config.snap}
                    id="rw-snap"
                    onCheckedChange={(checked) => updateConfig("snap", checked)}
                    size="sm"
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

export default RulerWheelDemo
