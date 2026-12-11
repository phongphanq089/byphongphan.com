import { createServerFn } from "@tanstack/react-start"

export const getAdminSessionFn = createServerFn({ method: "GET" }).handler(
  async () => {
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
)
