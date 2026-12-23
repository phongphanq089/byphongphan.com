import { createFileRoute } from "@tanstack/react-router"

import { FullWidthCaliperRuler } from "@/features/home/components/full-width-caliper-ruler"
import { SectionAbout } from "@/features/home/section-about"
import { SectionExperience } from "@/features/home/section-experience"
import { HeroBanner } from "@/features/home/section-hero"
import { SectionLocation } from "@/features/home/section-location"
import { SectionTechStack } from "@/features/home/section-tech-stack"
import { SectionWork } from "@/features/home/section-work"
import { SectionWriting } from "@/features/home/section-writing"
import { getHomeWritingPreviewFn } from "@/server/posts"
import {
  createSeoMeta,
  type DynamicSiteSettings,
  pagesSeoConfig,
} from "@/shared/config"

export const Route = createFileRoute("/_site/")({
  loader: async () => {
    try {
      return await getHomeWritingPreviewFn()
    } catch {
      return {
        recentPosts: [],
        postsCount: 0,
        resourcesCount: 0,
      }
    }
  },
  head: ({ matches }) => {
    const rootMatch = matches.find((m) => (m.routeId as string) === "__root__")
    const siteSettings = (
      rootMatch?.loaderData as
        { siteSettings?: DynamicSiteSettings | null } | undefined
    )?.siteSettings

    return {
      meta: createSeoMeta(
        {
          title: siteSettings?.siteTitle?.trim() || pagesSeoConfig.home.title,
          description:
            siteSettings?.siteDescription?.trim() ||
            pagesSeoConfig.home.description,
          ogImage: siteSettings?.ogImage?.trim() || undefined,
        },
        siteSettings
      ),
    }
  },
  component: HomePage,
})

function HomePage() {
  const writingPreview = Route.useLoaderData()

  return (
    <div id="canvas" className="relative z-10 w-full">
      <FullWidthCaliperRuler />
      <HeroBanner />
      <SectionAbout />
      <SectionWork />
      <SectionTechStack />
      <SectionExperience />
      <SectionWriting
        recentPosts={writingPreview.recentPosts}
        postsCount={writingPreview.postsCount}
        resourcesCount={writingPreview.resourcesCount}
      />
      <SectionLocation />
    </div>
  )
}
