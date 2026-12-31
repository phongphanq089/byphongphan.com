import { SunIcon, Volume2Icon, VolumeXIcon } from "lucide-react"
import { useState } from "react"

import { GlassSlider } from "@/registry/animated/glass-slider"

export function GlassSliderDemo() {
  const [volume, setVolume] = useState(64)
  const [brightness, setBrightness] = useState(72)

  return (
    <div className="flex w-full max-w-md flex-col items-center justify-center gap-6 p-6">
      <GlassSlider
        label="Volume (Default)"
        value={volume}
        onValueChange={setVolume}
        startIcon={<VolumeXIcon />}
        endIcon={<Volume2Icon />}
        formatValue={(v) => `${Math.round(v)}%`}
      />

      <GlassSlider
        label="Clear Glass at Rest"
        value={brightness}
        onValueChange={setBrightness}
        restFrost={0}
        color="#f59e0b"
        endIcon={<SunIcon />}
        formatValue={(v) => `${Math.round(v)}%`}
      />

      <div className="h-px w-full bg-gradient-to-r from-transparent via-black/12 to-transparent dark:via-white/18" />

      <div className="flex w-full flex-col gap-5">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
          Sizes
        </span>
        <GlassSlider label="Small" size="sm" defaultValue={35} />
        <GlassSlider label="Medium" size="md" defaultValue={55} />
        <GlassSlider label="Large" size="lg" defaultValue={75} />
      </div>
    </div>
  )
}
