import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/groups")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { readGroupsFromDb } = await import("@/server/groups")
          const data = await readGroupsFromDb()

          return Response.json(data, {
            status: 200,
            headers: {
              "Cache-Control": "public, max-age=60, s-maxage=300",
            },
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
