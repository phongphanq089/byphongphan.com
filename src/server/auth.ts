import { createServerFn } from "@tanstack/react-start"

async function resolveAdminSession() {
  const [{ getRequestHeaders }, { auth }] = await Promise.all([
    import("@tanstack/react-start/server"),
    import("@/shared/lib/auth"),
  ])
  const headers = getRequestHeaders()
  const session = await auth.api.getSession({ headers })

  if (!session || session.user.role !== "admin") {
    return null
  }

  return session
}

export const getAdminSessionFn = createServerFn({ method: "GET" }).handler(
  async () => {
    return resolveAdminSession()
  }
)

/**
 * Server-side guard for admin mutations and protected queries.
 * Throws if the caller is unauthenticated or lacks the `admin` role.
 */
export async function requireAdminSessionFn() {
  const session = await resolveAdminSession()
  if (!session) {
    throw new Error("Unauthorized: Admin access required.")
  }

  return session
}
