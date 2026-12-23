import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/profile")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        try {
          const { enforcePublicApiRateLimit, PUBLIC_API_CACHE_HEADERS } =
            await import("@/server/lib/public-api-guard")
          const rateLimited = enforcePublicApiRateLimit(request, {
            bucket: "api-profile",
          })
          if (rateLimited) return rateLimited

          const { readPublicProfileFromDb } = await import("@/server/profile")
          const profile = await readPublicProfileFromDb()

          if (!profile) {
            return Response.json(
              { error: "Public profile is not available" },
              { status: 404 }
            )
          }

          return Response.json(profile, {
            status: 200,
            headers: PUBLIC_API_CACHE_HEADERS,
          })
        } catch {
          return Response.json(
            { error: "Failed to load public profile" },
            { status: 500 }
          )
        }
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
