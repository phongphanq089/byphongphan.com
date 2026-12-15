import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

import { requireAdminSessionFn } from "./auth"

const sendTestEmailInputSchema = z.object({
  to: z.email({ message: "Please enter a valid recipient email." }),
})

export const getEmailConfigStatusFn = createServerFn({ method: "GET" }).handler(
  async () => {
    await requireAdminSessionFn()
    const { getResendConfigStatus } = await import("@/shared/lib/email")
    return getResendConfigStatus()
  }
)

export const sendAdminTestEmailFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => sendTestEmailInputSchema.parse(data))
  .handler(async ({ data }) => {
    await requireAdminSessionFn()

    const [{ db }, { adminProfile }] = await Promise.all([
      import("@/db"),
      import("@/db/schema"),
    ])
    const [profile] = await db
      .select({ emailNotifications: adminProfile.emailNotifications })
      .from(adminProfile)
      .limit(1)

    if (profile && !profile.emailNotifications) {
      throw new Error(
        "Email notifications are turned off. Enable Email Notifications and save your profile to send test alerts."
      )
    }

    const { sendTestNotificationEmail } = await import("@/shared/lib/email")
    await sendTestNotificationEmail(data.to.trim())
    return { ok: true, to: data.to.trim() }
  })
