import { CodeIcon, EyeIcon, SettingsIcon } from "lucide-react"

import type { ComponentVariant } from "@/features/component-ui/types"
import {
  GlassTabs,
  GlassTabsList,
  GlassTabsPanel,
  GlassTabsTab,
} from "@/registry/animated/glass-tabs"

export function GlassTabsPill() {
  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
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
  )
}

export function GlassTabsUnderline() {
  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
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
  )
}

export function GlassTabsVertical() {
  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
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
  )
}

export const GLASS_TABS_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-tabs-pill",
    title: "Liquid Pill (Default)",
    description:
      "WebGL2 GlassLayer list bar with a spring-animated specular active pill.",
    component: GlassTabsPill,
  },
  {
    id: "glass-tabs-underline",
    title: "Underline",
    description:
      "Minimalist underline rail with spring-physics active indicator.",
    component: GlassTabsUnderline,
  },
  {
    id: "glass-tabs-vertical",
    title: "Vertical",
    description:
      "Vertical liquid-glass tab list with side-by-side animated panel.",
    component: GlassTabsVertical,
  },
]
