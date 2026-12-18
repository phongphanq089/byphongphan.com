import { createServerFn } from "@tanstack/react-start"

import { adminProfileSchema } from "@/admin/features/profile/profile.validate"
import type { AdminProfileData } from "@/admin/features/profile/types"
import type { adminProfile } from "@/db/schema"

import { requireAdminSessionFn } from "./auth"

const DEFAULT_PROFILE_ID = "default"

export type PublicProfileData = Omit<
  AdminProfileData,
  "twoFactorEnabled" | "emailNotifications"
>

function mapProfileRow(
  row: typeof adminProfile.$inferSelect
): AdminProfileData {
  return {
    fullName: row.fullName,
    displayName: row.displayName,
    headline: row.headline,
    bio: row.bio,
    extendedBio: row.extendedBio,
    location: row.location,
    timezone: row.timezone,
    email: row.email,
    phone: row.phone,
    avatarUrl: row.avatarUrl,
    githubUsername: row.githubUsername,
    status: row.status,
    statusLabel: row.statusLabel,
    showLiveClock: row.showLiveClock,
    publicProfileVisible: row.publicProfileVisible,
    twoFactorEnabled: row.twoFactorEnabled,
    emailNotifications: row.emailNotifications,
    socials: row.socials,
    techGroups: row.techGroups,
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function readAdminProfileFromDb(): Promise<AdminProfileData | null> {
  const [{ eq }, { db }, { adminProfile }] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const [row] = await db
    .select()
    .from(adminProfile)
    .where(eq(adminProfile.id, DEFAULT_PROFILE_ID))
    .limit(1)

  return row ? mapProfileRow(row) : null
}

export async function readPublicProfileFromDb(): Promise<PublicProfileData | null> {
  const profile = await readAdminProfileFromDb()
  if (!profile || !profile.publicProfileVisible) {
    return null
  }

  return {
    fullName: profile.fullName,
    displayName: profile.displayName,
    headline: profile.headline,
    bio: profile.bio,
    extendedBio: profile.extendedBio,
    location: profile.location,
    timezone: profile.timezone,
    email: profile.email,
    phone: profile.phone,
    avatarUrl: profile.avatarUrl,
    githubUsername: profile.githubUsername,
    status: profile.status,
    statusLabel: profile.statusLabel,
    showLiveClock: profile.showLiveClock,
    publicProfileVisible: profile.publicProfileVisible,
    socials: profile.socials,
    techGroups: profile.techGroups,
    updatedAt: profile.updatedAt,
  }
}

export const getAdminProfileFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminProfileData | null> => {
    await requireAdminSessionFn()
    return readAdminProfileFromDb()
  }
)

export const updateAdminProfileFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => adminProfileSchema.parse(data))
  .handler(async ({ data }): Promise<AdminProfileData> => {
    await requireAdminSessionFn()

    const [{ db }, { adminProfile }] = await Promise.all([
      import("@/db"),
      import("@/db/schema"),
    ])

    const now = new Date()
    const [saved] = await db
      .insert(adminProfile)
      .values({
        id: DEFAULT_PROFILE_ID,
        ...data,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: adminProfile.id,
        set: {
          ...data,
          updatedAt: now,
        },
      })
      .returning()

    return mapProfileRow(saved)
  })
