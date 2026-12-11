import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/settings")({
  server: {
    handlers: {
      GET: async () => {
        try {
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
            headers: {
              "Cache-Control": "public, max-age=60, s-maxage=300",
            },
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
