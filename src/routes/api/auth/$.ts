import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        const { handleAuthRequest } = await import("@/server/auth")
        return handleAuthRequest(request)
      },
      POST: async ({ request }: { request: Request }) => {
        const { handleAuthRequest } = await import("@/server/auth")
        return handleAuthRequest(request)
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
