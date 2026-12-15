import "dotenv/config"

import { eq } from "drizzle-orm"

import { db } from "../src/db"
import { user } from "../src/db/schema"
import { auth } from "../src/shared/lib/auth"

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim()
  const password = process.env.ADMIN_PASSWORD
  const name = process.env.ADMIN_NAME?.trim() || "Admin"

  if (!email || !password) {
    console.error(
      "Missing ADMIN_EMAIL or ADMIN_PASSWORD. Set them in .env or pass via environment variables before running db:seed-admin."
    )
    process.exit(1)
  }

  const existing = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.email, email))
    .limit(1)

  if (existing.length > 0) {
    if (existing[0].role !== "admin") {
      await db
        .update(user)
        .set({ role: "admin" })
        .where(eq(user.id, existing[0].id))
      console.log(`Promoted existing user "${email}" to admin.`)
    } else {
      console.log(`Admin user "${email}" already exists.`)
    }
    return
  }

  const created = await auth.api.signUpEmail({
    body: {
      email,
      password,
      name,
    },
  })

  await db
    .update(user)
    .set({ role: "admin", emailVerified: true })
    .where(eq(user.id, created.user.id))

  console.log(`Created admin user: ${email}`)
}

main().catch((error: unknown) => {
  console.error("Failed to seed admin user:", error)
  process.exit(1)
})
