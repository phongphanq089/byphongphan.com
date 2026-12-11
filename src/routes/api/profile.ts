import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/profile")({
  server: {
    handlers: {
      GET: async () => {
        try {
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
            headers: {
              "Cache-Control": "public, max-age=60, s-maxage=300",
            },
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
