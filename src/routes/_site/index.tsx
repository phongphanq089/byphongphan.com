import { createFileRoute } from "@tanstack/react-router"

import { SectionAbout } from "@/features/home/section-about"
import { HeroBanner } from "@/features/home/section-hero"
import { SectionWork } from "@/features/home/section-work"
import { createSeoMeta } from "@/shared/config"

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: createSeoMeta("home"),
  }),
  component: HomePage,
})

function HomePage() {
  return (
    <div id="canvas" className="relative z-10 w-full">
      <HeroBanner />
      <SectionAbout />
      <SectionWork />

      <div className="px-5 py-8">
        <section className="space-y-3">
          <div className="editorial-muted text-[10px] tracking-widest uppercase">
            03 / Experience &amp; Writing Slot (Stage 3)
          </div>
          <div className="editorial-border editorial-pill h-24 rounded-xl border border-dashed" />
        </section>
      </div>
    </div>
  )
}
