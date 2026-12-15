import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        const { auth } = await import("@/shared/lib/auth")
        return auth.handler(request)
      },
      POST: async ({ request }: { request: Request }) => {
        const { auth } = await import("@/shared/lib/auth")
        return auth.handler(request)
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any)
