import { useState } from "react"

import {
  GlassRadioGroup,
  GlassRadioItem,
} from "@/registry/animated/glass-radio"

export function GlassRadioDemo() {
  const [plan, setPlan] = useState("pro")
  const [cadence, setCadence] = useState("daily")
  const [accent, setAccent] = useState("emerald")

  return (
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-8 p-6">
      <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2">
        {/* Vertical Group */}
        <div className="flex flex-col items-start gap-3">
          <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
            Vertical Group
          </span>
          <GlassRadioGroup
            value={plan}
            onValueChange={(next) => setPlan(String(next))}
          >
            <GlassRadioItem
              value="starter"
              label="Starter"
              description="Up to 3 projects."
            />
            <GlassRadioItem
              value="pro"
              label="Pro Studio"
              description="Unlimited registries."
            />
            <GlassRadioItem
              value="enterprise"
              label="Enterprise"
              description="Dedicated SLA."
            />
          </GlassRadioGroup>
        </div>

        {/* Sizes & Accent Colors */}
        <div className="flex flex-col items-start gap-3">
          <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
            Sizes & Accent Colors
          </span>
          <GlassRadioGroup
            size="lg"
            color="#10b981"
            value={accent}
            onValueChange={(next) => setAccent(String(next))}
          >
            <GlassRadioItem value="emerald" label="Emerald (Large)" />
            <GlassRadioItem
              value="amber"
              color="#f59e0b"
              label="Amber Accent"
            />
            <GlassRadioItem value="rose" color="#f43f5e" label="Rose Accent" />
          </GlassRadioGroup>
        </div>
      </div>

      <div className="h-px w-full bg-gradient-to-r from-transparent via-black/12 to-transparent dark:via-white/18" />

      {/* Horizontal Group */}
      <div className="flex w-full flex-col items-center gap-3">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65">
          Horizontal Group
        </span>
        <GlassRadioGroup
          orientation="horizontal"
          value={cadence}
          onValueChange={(next) => setCadence(String(next))}
        >
          <GlassRadioItem value="daily" label="Daily" />
          <GlassRadioItem value="weekly" label="Weekly" />
          <GlassRadioItem value="monthly" label="Monthly" />
        </GlassRadioGroup>
      </div>
    </div>
  )
}
