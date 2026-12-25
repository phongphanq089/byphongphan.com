import { CodeIcon, EyeIcon, SettingsIcon } from "lucide-react"

import {
  GlassTabs,
  GlassTabsList,
  GlassTabsPanel,
  GlassTabsTab,
} from "@/registry/animated/glass-tabs"

export function GlassTabsDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-8 p-6">
      <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2">
        {/* Liquid Pill */}
        <div className="flex flex-col items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
            Liquid Pill
          </span>
          <GlassTabs
            defaultValue="preview"
            className="w-full max-w-sm items-center"
          >
            <GlassTabsList>
              <GlassTabsTab value="preview">
                <EyeIcon />
                Preview
              </GlassTabsTab>
              <GlassTabsTab value="code">
                <CodeIcon />
                Code
              </GlassTabsTab>
              <GlassTabsTab value="settings">
                <SettingsIcon />
                Settings
              </GlassTabsTab>
            </GlassTabsList>
            <GlassTabsPanel
              value="preview"
              className="w-full rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
            >
              Interactive component stage with live theme and prop controls.
            </GlassTabsPanel>
            <GlassTabsPanel
              value="code"
              className="w-full rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
            >
              Copy-ready TSX source and shadcn CLI installation snippet.
            </GlassTabsPanel>
            <GlassTabsPanel
              value="settings"
              className="w-full rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
            >
              Adjust glass optics, refraction depth, and reduced motion.
            </GlassTabsPanel>
          </GlassTabs>
        </div>

        {/* Underline */}
        <div className="flex flex-col items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
            Underline
          </span>
          <GlassTabs defaultValue="account" className="w-full max-w-sm">
            <GlassTabsList variant="underline">
              <GlassTabsTab value="account">Account</GlassTabsTab>
              <GlassTabsTab value="billing">Billing</GlassTabsTab>
              <GlassTabsTab value="tokens">API Tokens</GlassTabsTab>
            </GlassTabsList>
            <GlassTabsPanel
              value="account"
              className="rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
            >
              Manage your profile details and primary email address.
            </GlassTabsPanel>
            <GlassTabsPanel
              value="billing"
              className="rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
            >
              Review active subscription tier and recent invoices.
            </GlassTabsPanel>
            <GlassTabsPanel
              value="tokens"
              className="rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
            >
              Create and revoke scoped personal access tokens.
            </GlassTabsPanel>
          </GlassTabs>
        </div>
      </div>

      {/* Vertical */}
      <div className="flex w-full flex-col items-center gap-2.5 border-t border-border/60 pt-6">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Vertical
        </span>
        <GlassTabs
          defaultValue="general"
          orientation="vertical"
          className="w-full max-w-md"
        >
          <GlassTabsList>
            <GlassTabsTab value="general">General</GlassTabsTab>
            <GlassTabsTab value="domains">Domains</GlassTabsTab>
            <GlassTabsTab value="members">Members</GlassTabsTab>
          </GlassTabsList>
          <GlassTabsPanel
            value="general"
            className="rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
          >
            Project name, framework preset, and root directory settings.
          </GlassTabsPanel>
          <GlassTabsPanel
            value="domains"
            className="rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
          >
            Custom domains and automatic TLS certificate provisioning.
          </GlassTabsPanel>
          <GlassTabsPanel
            value="members"
            className="rounded-2xl border border-border/60 bg-card/50 p-4 text-muted-foreground"
          >
            Invite collaborators and assign role-based permissions.
          </GlassTabsPanel>
        </GlassTabs>
      </div>
    </div>
  )
}
