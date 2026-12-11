import { createFileRoute, redirect } from "@tanstack/react-router"

import AdminLayout from "@/admin/layouts/admin-layout"
import { getAdminSessionFn } from "@/server/auth"

export const Route = createFileRoute("/_admin")({
  beforeLoad: async () => {
    const session = await getAdminSessionFn()
    if (!session) {
      throw redirect({ to: "/admin/login" })
    }
    return { session }
  },
  head: () => ({
    meta: [
      {
        name: "title",
        content: "Admin Dashboard Overview | byphongphan.com",
      },
    ],
  }),
  component: AdminLayout,
})
