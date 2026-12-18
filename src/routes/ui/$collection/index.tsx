import { createFileRoute, notFound } from "@tanstack/react-router"

import { StudioCatalogGrid } from "@/features/ui-studio"

export const Route = createFileRoute("/ui/$collection/")({
  loader: async ({ params }) => {
    const { resolveStudioSegment } = await import("@/features/ui-studio")
    const resolved = resolveStudioSegment(params.collection)
    if (!resolved) {
      throw notFound()
    }
    return {
      segment: params.collection,
      kind: resolved.kind,
      label: resolved.label,
    }
  },
  head: ({ loaderData }) => {
    const label = loaderData?.label ?? "UI Studio"
    return {
      meta: [
        { title: `${label} • UI Studio` },
        {
          name: "description",
          content: `Browse the ${label.toLowerCase()} collection of the byphongphan registry — interactive previews and one-command installs.`,
        },
      ],
    }
  },
  component: UiCollectionPage,
})

function UiCollectionPage() {
  const { segment } = Route.useLoaderData()
  return <StudioCatalogGrid segment={segment} />
}
