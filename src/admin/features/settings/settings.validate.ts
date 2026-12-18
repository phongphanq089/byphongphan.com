import { z } from "zod"

const isValidHttpUrl = (val: string) => {
  try {
    const parsed = new URL(val)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1, "Site name is required"),
  siteTitle: z.string().trim().min(1, "Site title is required"),
  siteDescription: z.string().trim().min(1, "Site description is required"),
  siteUrl: z
    .string()
    .trim()
    .min(1, "Site URL is required")
    .refine(isValidHttpUrl, { message: "Must be a valid http(s) URL" }),
  locale: z.string().trim().min(1, "Locale is required"),
  themeColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color (e.g. #09090b)"),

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
  repoUrl: z
    .string()
    .trim()
    .refine((val) => !val || isValidHttpUrl(val), {
      message: "Must be a valid http(s) URL",
    }),
  enableSitemap: z.boolean(),
  enableAnalytics: z.boolean(),
  maintenanceMode: z.boolean(),
})

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>
