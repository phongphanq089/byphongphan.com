import { integer, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core"

export const mediaKindEnum = pgEnum("media_kind", ["image", "video", "audio"])

export const mediaFolders = pgTable("media_folders", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const mediaAssets = pgTable("media_assets", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  fileName: text("file_name").notNull(),
  kind: mediaKindEnum("kind").notNull(),
  mimeType: text("mime_type").notNull(),
  folderId: text("folder_id").references(() => mediaFolders.id, {
    onDelete: "set null",
  }),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  sizeBytes: integer("size_bytes").notNull(),
  width: integer("width"),
  height: integer("height"),
  durationSeconds: integer("duration_seconds"),
  altText: text("alt_text").notNull().default(""),
  usedInCount: integer("used_in_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})
