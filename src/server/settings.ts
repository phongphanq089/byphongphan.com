 
import { createServerFn } from "@tanstack/react-start"

import { siteSettingsSchema } from "@/admin/features/settings/settings.validate"
import type { AdminSiteSettingsData } from "@/admin/features/settings/types"
import type { siteSettings } from "@/db/schema"

import { requireAdminSessionFn } from "./auth"

const DEFAULT_SETTINGS_ID = "default"

function mapSettingsRow(
  row: typeof siteSettings.$inferSelect
): AdminSiteSettingsData {
  return {
    siteName: row.siteName,
    siteTitle: row.siteTitle,
    siteDescription: row.siteDescription,
    siteUrl: row.siteUrl,
    locale: row.locale,
    themeColor: row.themeColor,
    ogImage: row.ogImage,
    twitterHandle: row.twitterHandle,
    twitterCard: row.twitterCard,
    keywords: row.keywords,
    noIndex: row.noIndex,
    favicon: row.favicon,
    faviconSvg: row.faviconSvg,
    faviconDarkSvg: row.faviconDarkSvg,
    appleTouchIcon: row.appleTouchIcon,
    registryNamespace: row.registryNamespace,
    registryUrlTemplate: row.registryUrlTemplate,
    repoUrl: row.repoUrl,
    enableSitemap: row.enableSitemap,
    enableAnalytics: row.enableAnalytics,
    maintenanceMode: row.maintenanceMode,
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function readSiteSettingsFromDb(): Promise<AdminSiteSettingsData | null> {
  const [{ eq }, { db }, { siteSettings }] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, DEFAULT_SETTINGS_ID))
    .limit(1)

  return row ? mapSettingsRow(row) : null
}

export const getSiteSettingsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminSiteSettingsData | null> => {
    await requireAdminSessionFn()
    return readSiteSettingsFromDb()
  }
)

export const updateSiteSettingsFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => siteSettingsSchema.parse(data))
  .handler(async ({ data }): Promise<AdminSiteSettingsData> => {
    await requireAdminSessionFn()

    const [{ db }, { siteSettings }] = await Promise.all([
      import("@/db"),
      import("@/db/schema"),
    ])

    const now = new Date()
    const [saved] = await db
      .insert(siteSettings)
      .values({
        id: DEFAULT_SETTINGS_ID,
        ...data,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: {
          ...data,
          updatedAt: now,
        },
      })
      .returning()

    return mapSettingsRow(saved)
  })
