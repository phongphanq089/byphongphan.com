import { createFileRoute } from "@tanstack/react-router"

import { SectionAbout } from "@/features/home/section-about"
import { SectionExperience } from "@/features/home/section-experience"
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
      <SectionExperience />
    </div>
  )
}
