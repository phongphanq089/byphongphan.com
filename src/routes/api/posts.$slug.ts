import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/posts/$slug")({
  server: {
    handlers: {
      GET: async ({ params }: { params: { slug: string } }) => {
        try {
          const slug = params.slug?.trim()
          if (!slug) {
            return Response.json(
              { error: "Article slug is required" },
              { status: 400 }
            )
          }

          const { readPublishedPostBySlugFromDb } =
            await import("@/server/posts")
          const post = await readPublishedPostBySlugFromDb(slug)

          if (!post) {
            return Response.json(
              { error: "Article not found" },
              { status: 404 }
            )
          }

          return Response.json(post, {
            status: 200,
            headers: {
              "Cache-Control": "public, max-age=60, s-maxage=300",
            },
          })
        } catch {
          return Response.json(
            { error: "Failed to load article" },
            { status: 500 }
          )
        }
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
