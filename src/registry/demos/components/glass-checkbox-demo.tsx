import { useState } from "react"

import { GlassCheckbox } from "@/registry/animated/glass-checkbox"

export function GlassCheckboxDemo() {
  const [remember, setRemember] = useState(true)
  const [analytics, setAnalytics] = useState(false)

  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <div className="flex flex-col gap-4">
        <GlassCheckbox
          checked={remember}
          onCheckedChange={setRemember}
          label="Remember this device"
          description="Keep your session active for 30 days."
        />
        <GlassCheckbox
          checked={analytics}
          onCheckedChange={setAnalytics}
          label="Share crash diagnostics"
          description="Help improve shader performance."
        />
      </div>
    </div>
  )
}
