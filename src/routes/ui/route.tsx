import { createFileRoute, useParams } from "@tanstack/react-router"

import { SiteLayout } from "@/app/layouts/site-layout"
import { StudioShell } from "@/features/ui-studio"
import { createSeoMeta, siteConfig } from "@/shared/config"

export const Route = createFileRoute("/ui")({
  head: () => {
    const url = `${siteConfig.url}/ui`
    return {
      meta: createSeoMeta({
        title: "UI Studio • Phong Phan",
        description:
          "Interactive studio for the byphongphan registry — browse, preview and install components, blocks and hooks.",
        ogImage: "/og-ui.jpg",
        url,
      }),
      links: [{ rel: "canonical", href: url }],
    }
  },
  component: UiStudioLayout,
})

function UiStudioLayout() {
  const rawParams = useParams({ strict: false }) as { slug?: string }
  const isDetailRoute = typeof rawParams.slug === "string"

  if (isDetailRoute) {
    return <StudioShell />
  }

  return <SiteLayout defaultWidth={1160} />
}
