import { CodeIcon, EyeIcon, SettingsIcon } from "lucide-react"

import {
  GlassTabs,
  GlassTabsList,
  GlassTabsPanel,
  GlassTabsTab,
} from "@/registry/animated/glass-tabs"

const PANEL_CLASS =
  "w-full rounded-xl border border-black/10 bg-white/55 p-4 text-[13px] leading-relaxed text-neutral-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-black/30 dark:text-white/85 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"

const LABEL_CLASS =
  "font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65"

export function GlassTabsDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-8 p-6">
      <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2">
        {/* Liquid Pill */}
        <div className="flex flex-col items-center gap-2.5">
          <span className={LABEL_CLASS}>Liquid Pill</span>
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
            <GlassTabsPanel value="preview" className={PANEL_CLASS}>
              Interactive component stage with live theme and prop controls.
            </GlassTabsPanel>
            <GlassTabsPanel value="code" className={PANEL_CLASS}>
              Copy-ready TSX source and shadcn CLI installation snippet.
            </GlassTabsPanel>
            <GlassTabsPanel value="settings" className={PANEL_CLASS}>
              Adjust glass optics, refraction depth, and reduced motion.
            </GlassTabsPanel>
          </GlassTabs>
        </div>

        {/* Underline */}
        <div className="flex flex-col items-center gap-2.5">
          <span className={LABEL_CLASS}>Underline</span>
          <GlassTabs defaultValue="account" className="w-full max-w-sm">
            <GlassTabsList variant="underline">
              <GlassTabsTab value="account">Account</GlassTabsTab>
              <GlassTabsTab value="billing">Billing</GlassTabsTab>
              <GlassTabsTab value="tokens">API Tokens</GlassTabsTab>
            </GlassTabsList>
            <GlassTabsPanel value="account" className={PANEL_CLASS}>
              Manage your profile details and primary email address.
            </GlassTabsPanel>
            <GlassTabsPanel value="billing" className={PANEL_CLASS}>
              Review active subscription tier and recent invoices.
            </GlassTabsPanel>
            <GlassTabsPanel value="tokens" className={PANEL_CLASS}>
              Create and revoke scoped personal access tokens.
            </GlassTabsPanel>
          </GlassTabs>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-black/12 to-transparent dark:via-white/18"
      />

      {/* Vertical */}
      <div className="flex w-full flex-col items-center gap-2.5">
        <span className={LABEL_CLASS}>Vertical</span>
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
          <GlassTabsPanel value="general" className={PANEL_CLASS}>
            Project name, framework preset, and root directory settings.
          </GlassTabsPanel>
          <GlassTabsPanel value="domains" className={PANEL_CLASS}>
            Custom domains and automatic TLS certificate provisioning.
          </GlassTabsPanel>
          <GlassTabsPanel value="members" className={PANEL_CLASS}>
            Invite collaborators and assign role-based permissions.
          </GlassTabsPanel>
        </GlassTabs>
      </div>
    </div>
  )
}
