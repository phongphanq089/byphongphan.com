import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

export const resourcePricingEnum = pgEnum("resource_pricing", [
  "Free",
  "MIT",
  "Freemium",
  "Paid",
])

export const resourceCategories = pgTable("resource_categories", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon"),
  color: text("color"),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const resources = pgTable("resources", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  url: text("url").notNull(),
  description: text("description"),
  coverImage: text("cover_image").notNull(),
  coverImageAlt: text("cover_image_alt"),
  logo: text("logo"),
  categoryId: text("category_id")
    .notNull()
    .references(() => resourceCategories.id, { onDelete: "restrict" }),
  pricing: resourcePricingEnum("pricing").notNull().default("Free"),
  isFeatured: boolean("is_featured").notNull().default(false),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})
