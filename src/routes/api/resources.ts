import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/resources")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { readResourcesCatalogFromDb } =
            await import("@/server/resources")
          const data = await readResourcesCatalogFromDb()

          return Response.json(data, {
            status: 200,
            headers: {
              "Cache-Control": "public, max-age=60, s-maxage=300",
            },
          })
        } catch {
          return Response.json(
            { error: "Failed to load resources" },
            { status: 500 }
          )
        }
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
