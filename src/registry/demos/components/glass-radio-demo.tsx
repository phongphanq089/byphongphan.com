import { useState } from "react"

import {
  GlassRadioGroup,
  GlassRadioItem,
} from "@/registry/animated/glass-radio"

export function GlassRadioDemo() {
  const [plan, setPlan] = useState("pro")

  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <GlassRadioGroup
        value={plan}
        onValueChange={(next) => setPlan(String(next))}
      >
        <GlassRadioItem
          value="starter"
          label="Starter"
          description="Up to 3 projects and basic analytics."
        />
        <GlassRadioItem
          value="pro"
          label="Pro Studio"
          description="Unlimited registries and custom domains."
        />
        <GlassRadioItem
          value="enterprise"
          label="Enterprise"
          description="Dedicated SLA and team permissions."
        />
      </GlassRadioGroup>
    </div>
  )
}
