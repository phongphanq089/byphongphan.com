import { createFileRoute } from "@tanstack/react-router"

import { SiteLayout } from "@/app/layouts/site-layout"

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
})
