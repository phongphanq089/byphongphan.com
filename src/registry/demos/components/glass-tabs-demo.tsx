import { BellIcon, LayersIcon, ShieldCheckIcon } from "lucide-react"

import {
  GlassTabs,
  GlassTabsList,
  GlassTabsPanel,
  GlassTabsTab,
} from "@/registry/animated/glass-tabs"

export function GlassTabsDemo() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <GlassTabs
        defaultValue="overview"
        className="w-full max-w-md items-center"
      >
        <GlassTabsList>
          <GlassTabsTab value="overview">
            <LayersIcon />
            Overview
          </GlassTabsTab>
          <GlassTabsTab value="security">
            <ShieldCheckIcon />
            Security
          </GlassTabsTab>
          <GlassTabsTab value="alerts">
            <BellIcon />
            Alerts
          </GlassTabsTab>
        </GlassTabsList>

        <GlassTabsPanel
          value="overview"
          className="w-full rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
        >
          Monitor active deployments, edge regions, and real-time latency from
          one unified control plane.
        </GlassTabsPanel>
        <GlassTabsPanel
          value="security"
          className="w-full rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
        >
          Configure SSO providers, rotated API tokens, and automated audit logs
          for your workspace.
        </GlassTabsPanel>
        <GlassTabsPanel
          value="alerts"
          className="w-full rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
        >
          Route build failures and threshold notifications to Slack, email, or
          custom webhooks.
        </GlassTabsPanel>
      </GlassTabs>
    </div>
  )
}
