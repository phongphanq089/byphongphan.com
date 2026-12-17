import { createFileRoute } from "@tanstack/react-router"

import { SectionAbout } from "@/features/home/section-about"
import { HeroBanner } from "@/features/home/section-hero"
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

      <div className="space-y-8 px-5 py-8">
        <section className="editorial-border space-y-3 border-b pb-6">
          <div className="editorial-muted text-[10px] tracking-widest uppercase">
            02 / Registry &amp; Craft 2×2 Grid (@container 470px reflow)
          </div>
          <div className="craft-grid gap-y-4">
            <div className="editorial-border editorial-pill rounded-xl border p-4">
              <div className="font-editorial fluid-card-h">/components</div>
              <p className="editorial-muted fluid-card-p mt-1">
                UI primitives &amp; motion
              </p>
            </div>
            <div className="editorial-border editorial-pill rounded-xl border p-4">
              <div className="font-editorial fluid-card-h">/blocks</div>
              <p className="editorial-muted fluid-card-p mt-1">
                Production page blocks
              </p>
            </div>
            <div className="editorial-border editorial-pill rounded-xl border p-4">
              <div className="font-editorial fluid-card-h">/hooks</div>
              <p className="editorial-muted fluid-card-p mt-1">
                Composable React hooks
              </p>
            </div>
            <div className="editorial-border editorial-pill rounded-xl border p-4">
              <div className="font-editorial fluid-card-h">/mcp</div>
              <p className="editorial-muted fluid-card-p mt-1">
                AI agent registry server
              </p>
            </div>
          </div>
        </section>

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
