import { createFileRoute, redirect } from "@tanstack/react-router"
import { Lock } from "lucide-react"

import { AdminLoginForm } from "@/admin/features/auth"
import { getAdminSessionFn } from "@/server/auth"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui"

export const Route = createFileRoute("/admin_/login")({
  beforeLoad: async () => {
    const session = await getAdminSessionFn()
    if (session) {
      throw redirect({ to: "/admin" })
    }
  },
  head: () => ({
    meta: [
      {
        title: "Admin Sign In | byphongphan.com",
      },
    ],
  }),
  component: AdminLoginPage,
})

function AdminLoginPage() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/30 px-4 py-10">
      <Card className="w-full max-w-md border-border/80 shadow-sm">
        <CardHeader className="space-y-1.5 text-center">
          <div className="mx-auto mb-1 flex size-10 items-center justify-center rounded-xl border border-border bg-background text-foreground shadow-xs">
            <Lock className="size-4" />
          </div>
          <CardTitle className="text-base font-semibold">
            Admin Workspace
          </CardTitle>
          <CardDescription className="text-xs">
            Sign in with your administrator credentials to continue.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <AdminLoginForm />
        </CardContent>
      </Card>
    </div>
  )
}
