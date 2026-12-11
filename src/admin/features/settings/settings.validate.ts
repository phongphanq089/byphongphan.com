import { z } from "zod"

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1, "Site name is required"),
  siteTitle: z.string().trim().min(1, "Site title is required"),
  siteDescription: z.string().trim().min(1, "Site description is required"),
  siteUrl: z.string().trim().min(1, "Site URL is required"),
  locale: z.string().trim().min(1, "Locale is required"),
  themeColor: z.string().trim().min(1, "Theme color is required"),

  ogImage: z.string().trim(),
  twitterHandle: z.string().trim(),
  twitterCard: z.enum(["summary", "summary_large_image"]),
  keywords: z.array(z.string().trim()),
  noIndex: z.boolean(),

  favicon: z.string().trim(),
  faviconSvg: z.string().trim(),
  faviconDarkSvg: z.string().trim(),
  appleTouchIcon: z.string().trim(),

  registryNamespace: z.string().trim(),
  registryUrlTemplate: z.string().trim(),
  repoUrl: z.string().trim(),
  enableSitemap: z.boolean(),
  enableAnalytics: z.boolean(),
  maintenanceMode: z.boolean(),
})

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>
