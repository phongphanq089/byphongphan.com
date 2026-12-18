import {
  boolean,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

export const profileAvailabilityEnum = pgEnum("profile_availability_status", [
  "available",
  "building",
  "busy",
  "offline",
])

export const twitterCardEnum = pgEnum("twitter_card_type", [
  "summary",
  "summary_large_image",
])

export interface ProfileSocialsJson {
  github: string
  linkedin: string
  twitter: string
  website: string
}

export interface ProfileTechGroupJson {
  id: string
  label: string
  items: string
}

export const adminProfile = pgTable("admin_profile", {
  id: text("id").primaryKey().default("default"),
  fullName: text("full_name").notNull(),
  displayName: text("display_name").notNull(),
  headline: text("headline").notNull(),
  bio: text("bio").notNull(),
  extendedBio: text("extended_bio").notNull().default(""),
  location: text("location").notNull().default(""),
  timezone: text("timezone").notNull().default("Asia/Ho_Chi_Minh"),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  githubUsername: text("github_username").notNull().default(""),
  status: profileAvailabilityEnum("status").notNull().default("available"),
  statusLabel: text("status_label").notNull().default(""),
  showLiveClock: boolean("show_live_clock").notNull().default(true),
  publicProfileVisible: boolean("public_profile_visible")
    .notNull()
    .default(true),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  socials: jsonb("socials")
    .$type<ProfileSocialsJson>()
    .notNull()
    .default({ github: "", linkedin: "", twitter: "", website: "" }),
  techGroups: jsonb("tech_groups")
    .$type<ProfileTechGroupJson[]>()
    .notNull()
    .default([]),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey().default("default"),
  siteName: text("site_name").notNull(),
  siteTitle: text("site_title").notNull(),
  siteDescription: text("site_description").notNull(),
  siteUrl: text("site_url").notNull(),
  locale: text("locale").notNull().default("en_US"),
  themeColor: text("theme_color").notNull().default("#000000"),
  ogImage: text("og_image").notNull().default(""),
  twitterHandle: text("twitter_handle").notNull().default(""),
  twitterCard: twitterCardEnum("twitter_card")
    .notNull()
    .default("summary_large_image"),
  keywords: jsonb("keywords").$type<string[]>().notNull().default([]),
  noIndex: boolean("no_index").notNull().default(false),
  favicon: text("favicon").notNull().default(""),
  faviconSvg: text("favicon_svg").notNull().default(""),
  faviconDarkSvg: text("favicon_dark_svg").notNull().default(""),
  appleTouchIcon: text("apple_touch_icon").notNull().default(""),
  registryNamespace: text("registry_namespace").notNull().default(""),
  registryUrlTemplate: text("registry_url_template").notNull().default(""),
  repoUrl: text("repo_url").notNull().default(""),
  enableSitemap: boolean("enable_sitemap").notNull().default(true),
  enableAnalytics: boolean("enable_analytics").notNull().default(true),
  maintenanceMode: boolean("maintenance_mode").notNull().default(false),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})
