import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/posts")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { readPostsCatalogFromDb } = await import("@/server/posts")
          const data = await readPostsCatalogFromDb({ publishedOnly: true })

          return Response.json(data, {
            status: 200,
            headers: {
              "Cache-Control": "public, max-age=60, s-maxage=300",
            },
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
