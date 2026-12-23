import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/posts")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        try {
          const { enforcePublicApiRateLimit, PUBLIC_API_CACHE_HEADERS } =
            await import("@/server/lib/public-api-guard")
          const rateLimited = enforcePublicApiRateLimit(request, {
            bucket: "api-posts",
          })
          if (rateLimited) return rateLimited

          const url = new URL(request.url)
          const params = url.searchParams

          const { publicBlogQuerySchema, readPublicBlogPageFromDb } =
            await import("@/server/posts")

          const parsed = publicBlogQuerySchema.safeParse({
            page: params.get("page") ?? undefined,
            pageSize: params.get("pageSize") ?? undefined,
            search: params.get("q") ?? params.get("search") ?? undefined,
            category: params.get("category") ?? undefined,
            series: params.get("series") ?? params.get("group") ?? undefined,
          })

          if (!parsed.success) {
            return Response.json(
              { error: "Invalid query parameters" },
              { status: 400 }
            )
          }

          const data = await readPublicBlogPageFromDb(parsed.data)

          return Response.json(data, {
            status: 200,
            headers: PUBLIC_API_CACHE_HEADERS,
          })
        } catch {
          return Response.json(
            { error: "Failed to load blog posts" },
            { status: 500 }
          )
        }
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
