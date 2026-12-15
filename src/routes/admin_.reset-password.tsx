import { createFileRoute, Link, redirect } from "@tanstack/react-router"
import { z } from "zod"

import { AdminResetPasswordForm } from "@/admin/features/auth"
import { getAdminSessionFn } from "@/server/auth"
import { ModeToggle } from "@/shared/ui/system/mode-toggle"

const resetSearchSchema = z.object({
  token: z.string().optional(),
  error: z.string().optional(),
})

export const Route = createFileRoute("/admin_/reset-password")({
  validateSearch: (search) => resetSearchSchema.parse(search),
  beforeLoad: async () => {
    const session = await getAdminSessionFn()
    if (session) {
      throw redirect({ to: "/admin" })
    }
  },
  head: () => ({
    meta: [
      {
        title: "Reset Password | byphongphan.com",
      },
    ],
  }),
  component: AdminResetPasswordPage,
})

function AdminResetPasswordPage() {
  const { token, error } = Route.useSearch()

  return (
    <div className="relative flex min-h-svh w-full flex-col justify-between bg-background px-6 py-8 text-foreground sm:px-12 sm:py-10">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="text-xs font-medium tracking-wider text-foreground/60 uppercase transition-colors hover:text-foreground"
        >
          byphongphan.com
        </Link>
        <ModeToggle />
      </div>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center py-12">
        <div className="mb-10 space-y-2">
          <p className="text-[11px] font-medium tracking-widest text-foreground/45 uppercase">
            Admin Recovery
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Set a new password
          </h1>
          <p className="text-sm text-foreground/60">
            Choose a strong password for your administrator account.
          </p>
        </div>

        <AdminResetPasswordForm token={token} error={error} />
      </div>

      <div className="text-[11px] text-foreground/40">
        Protected admin workspace
      </div>
    </div>
  )
}
