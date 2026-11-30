import { Volume2Icon, VolumeXIcon } from "lucide-react"
import { useState } from "react"

import { GlassSlider } from "@/registry/animated/glass-slider"

export function GlassSliderDemo() {
  const [volume, setVolume] = useState(64)

  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <GlassSlider
        label="Volume"
        value={volume}
        onValueChange={setVolume}
        startIcon={<VolumeXIcon />}
        endIcon={<Volume2Icon />}
        formatValue={(v) => `${Math.round(v)}%`}
      />
    </div>
  )
}
