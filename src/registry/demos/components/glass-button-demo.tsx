import { ArrowRightIcon, CheckIcon, SparklesIcon } from "lucide-react"

import { GlassButton } from "@/registry/animated/button/glass-button"

const LABEL_CLASS =
  "font-mono text-[10.5px] font-medium tracking-[0.18em] text-neutral-900/65 uppercase dark:text-white/65"

export function GlassButtonDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-8 p-6">
      {/* Clear & Tinted */}
      <div className="flex flex-col items-center gap-3">
        <span className={LABEL_CLASS}>Materials</span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <GlassButton icon={<ArrowRightIcon aria-hidden="true" />}>
            Get started
          </GlassButton>
          <GlassButton
            material="tinted"
            tint={0.45}
            className="bg-white text-neutral-900"
            icon={<CheckIcon aria-hidden="true" />}
            iconPosition="start"
          >
            Save Changes
          </GlassButton>
          <GlassButton
            material="tinted"
            tint={0.36}
            className="bg-blue-500 text-white"
            icon={<SparklesIcon aria-hidden="true" />}
            iconPosition="start"
          >
            Deploy Live
          </GlassButton>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="h-px w-full max-w-md bg-gradient-to-r from-transparent via-black/12 to-transparent dark:via-white/18"
      />

      {/* Sizes */}
      <div className="flex flex-col items-center gap-3">
        <span className={LABEL_CLASS}>Sizes</span>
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
