import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/categories")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        try {
          const { enforcePublicApiRateLimit, PUBLIC_API_CACHE_HEADERS } =
            await import("@/server/lib/public-api-guard")
          const rateLimited = enforcePublicApiRateLimit(request, {
            bucket: "api-categories",
          })
          if (rateLimited) return rateLimited

          const { readTaxonomyFromDb } = await import("@/server/categories")
          const data = await readTaxonomyFromDb()

          return Response.json(data, {
            status: 200,
            headers: PUBLIC_API_CACHE_HEADERS,
          })
        } catch {
          return Response.json(
            { error: "Failed to load categories and tags" },
            { status: 500 }
          )
        }
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
