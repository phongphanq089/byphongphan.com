import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/posts/$slug")({
  server: {
    handlers: {
      GET: async ({
        request,
        params,
      }: {
        request: Request
        params: { slug: string }
      }) => {
        try {
          const { enforcePublicApiRateLimit, PUBLIC_API_CACHE_HEADERS } =
            await import("@/server/lib/public-api-guard")
          const rateLimited = enforcePublicApiRateLimit(request, {
            bucket: "api-post-detail",
          })
          if (rateLimited) return rateLimited

          const slug = params.slug?.trim()
          if (!slug || slug.length > 160) {
            return Response.json(
              { error: "Invalid article slug" },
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
            headers: PUBLIC_API_CACHE_HEADERS,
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
