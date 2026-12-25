import { ArrowRightIcon, CheckIcon, SparklesIcon } from "lucide-react"

import { GlassButton } from "@/registry/animated/button/glass-button"

export function GlassButtonDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-8 p-6">
      {/* Clear & Tinted */}
      <div className="flex flex-col items-center gap-3">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Materials
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <GlassButton icon={<ArrowRightIcon aria-hidden="true" />}>
            Get started
          </GlassButton>
          <GlassButton
            material="tinted"
            className="bg-sky-500 text-white"
            icon={<CheckIcon aria-hidden="true" />}
            iconPosition="start"
          >
            Save Changes
          </GlassButton>
          <GlassButton
            material="tinted"
            className="bg-emerald-500 text-white"
            icon={<SparklesIcon aria-hidden="true" />}
            iconPosition="start"
          >
            Deploy Live
          </GlassButton>
        </div>
      </div>

      {/* Sizes */}
      <div className="flex flex-col items-center gap-3 border-t border-border/60 pt-6">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Sizes
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <GlassButton size="sm">Small</GlassButton>
          <GlassButton size="md">Medium</GlassButton>
          <GlassButton size="lg">Large</GlassButton>
          <GlassButton size="xl">Extra Large</GlassButton>
        </div>
      </div>
    </div>
  )
}
