import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/settings")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        try {
          const { enforcePublicApiRateLimit, PUBLIC_API_CACHE_HEADERS } =
            await import("@/server/lib/public-api-guard")
          const rateLimited = enforcePublicApiRateLimit(request, {
            bucket: "api-settings",
          })
          if (rateLimited) return rateLimited

          const { readSiteSettingsFromDb } = await import("@/server/settings")
          const settings = await readSiteSettingsFromDb()

          if (!settings) {
            return Response.json(
              { error: "Site settings not configured" },
              { status: 404 }
            )
          }

          return Response.json(settings, {
            status: 200,
            headers: PUBLIC_API_CACHE_HEADERS,
          })
        } catch {
          return Response.json(
            { error: "Failed to load site settings" },
            { status: 500 }
          )
        }
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
