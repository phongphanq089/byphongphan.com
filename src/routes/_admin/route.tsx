import { createFileRoute, redirect } from "@tanstack/react-router"
import { Loader2 } from "lucide-react"

import AdminLayout from "@/admin/layouts/admin-layout"
import { getAdminSessionFn } from "@/server/auth"

function AdminPendingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-svh flex-col items-center justify-center bg-background p-6 text-center text-foreground"
    >
      <div className="mb-5 flex size-14 items-center justify-center rounded-full border border-foreground/15 bg-foreground/[0.03]">
        <Loader2 className="size-5 animate-spin text-foreground" />
      </div>
      <p className="text-sm font-medium tracking-tight text-foreground">
        Loading Admin Workspace
      </p>
      <p className="mt-1.5 text-xs text-foreground/50">
        Verifying session and redirecting...
      </p>
    </div>
  )
}

export const Route = createFileRoute("/_admin")({
  beforeLoad: async () => {
    const session = await getAdminSessionFn()
    if (!session) {
      throw redirect({ to: "/admin/login" })
    }
    return { session }
  },
  pendingMs: 100,
  pendingComponent: AdminPendingScreen,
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
