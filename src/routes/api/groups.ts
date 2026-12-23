import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/groups")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        try {
          const { enforcePublicApiRateLimit, PUBLIC_API_CACHE_HEADERS } =
            await import("@/server/lib/public-api-guard")
          const rateLimited = enforcePublicApiRateLimit(request, {
            bucket: "api-groups",
          })
          if (rateLimited) return rateLimited

          const { readGroupsFromDb } = await import("@/server/groups")
          const data = await readGroupsFromDb()

          return Response.json(data, {
            status: 200,
            headers: PUBLIC_API_CACHE_HEADERS,
          })
        } catch {
          return Response.json(
            { error: "Failed to load series and groups" },
            { status: 500 }
          )
        }
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
