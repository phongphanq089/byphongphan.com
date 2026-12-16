import { createServerFn, createServerOnlyFn } from "@tanstack/react-start"

const resolveAdminSession = createServerOnlyFn(async () => {
  const [{ getRequestHeaders }, { auth }] = await Promise.all([
    import("@tanstack/react-start/server"),
    import("@/server/lib/auth"),
  ])
  const headers = getRequestHeaders()
  const session = await auth.api.getSession({ headers })

  if (!session || session.user.role !== "admin") {
    return null
  }

  return session
})

export const handleAuthRequest = createServerOnlyFn(
  async (request: Request) => {
    const { auth } = await import("@/server/lib/auth")
    return auth.handler(request)
  }
)

export const getAdminSessionFn = createServerFn({ method: "GET" }).handler(
  async () => {
    return resolveAdminSession()
  }
)

/**
 * Server-side guard for admin mutations and protected queries.
 * Throws if the caller is unauthenticated or lacks the `admin` role.
 */
export const requireAdminSessionFn = createServerOnlyFn(async () => {
  const session = await resolveAdminSession()
  if (!session) {
    throw new Error("Unauthorized: Admin access required.")
  }

  return session
})
