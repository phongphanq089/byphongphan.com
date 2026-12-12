import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/categories")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { readTaxonomyFromDb } = await import("@/server/categories")
          const data = await readTaxonomyFromDb()

          return Response.json(data, {
            status: 200,
            headers: {
              "Cache-Control": "public, max-age=60, s-maxage=300",
            },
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
