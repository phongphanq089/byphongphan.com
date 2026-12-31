import { useState } from "react"

import { GlassSwitch } from "@/registry/animated/glass-switch"

export function GlassSwitchDemo() {
  const [refraction, setRefraction] = useState(true)
  const [airplane, setAirplane] = useState(false)

  return (
    <div className="flex w-full max-w-md flex-col items-start justify-center gap-6 p-6">
      <GlassSwitch
        checked={refraction}
        onCheckedChange={setRefraction}
        label="Liquid refraction"
        description="Drag or tap to slide the glass knob."
      />

      <GlassSwitch
        checked={airplane}
        onCheckedChange={setAirplane}
        labelSide="left"
        label="Airplane Mode (Left Label)"
        description="Disable all wireless radios."
      />

      <div className="h-px w-full bg-gradient-to-r from-transparent via-black/12 to-transparent dark:via-white/18" />

      <div className="flex w-full flex-col gap-4">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
          Sizes & Accent Colors
        </span>
        <GlassSwitch defaultChecked size="sm" label="Small (22px)" />
        <GlassSwitch
          defaultChecked
          size="md"
          color="#10b981"
          label="Medium Emerald"
        />
        <GlassSwitch
          defaultChecked
          size="lg"
          color="#8b5cf6"
          label="Large Violet"
        />
      </div>
    </div>
  )
}
