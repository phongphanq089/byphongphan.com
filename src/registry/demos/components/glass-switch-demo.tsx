import { useState } from "react"

import { GlassSwitch } from "@/registry/animated/glass-switch"

export function GlassSwitchDemo() {
  const [notifications, setNotifications] = useState(true)
  const [autoSync, setAutoSync] = useState(false)

  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <div className="flex flex-col gap-4">
        <GlassSwitch
          checked={notifications}
          onCheckedChange={setNotifications}
          label="Push notifications"
          description="Receive instant build and deploy alerts."
        />
        <GlassSwitch
          checked={autoSync}
          onCheckedChange={setAutoSync}
          label="Auto-sync registry"
          description="Rebuild manifests automatically on save."
        />
      </div>
    </div>
  )
}
