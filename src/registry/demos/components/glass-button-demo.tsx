import { ArrowRightIcon, SparklesIcon } from "lucide-react"

import { GlassButton } from "@/registry/animated/button/glass-button"

export function GlassButtonDemo() {
  return (
    <div className="flex min-h-[260px] w-full flex-wrap items-center justify-center gap-4 p-6">
      <GlassButton icon={<ArrowRightIcon aria-hidden="true" />}>
        Get started
      </GlassButton>

      <GlassButton
        material="tinted"
        className="bg-sky-500 text-white"
        icon={<SparklesIcon aria-hidden="true" />}
        iconPosition="start"
      >
        Publish
      </GlassButton>
    </div>
  )
}
