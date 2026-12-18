import { createServerFn } from "@tanstack/react-start"

import {
  bulkSetGroupsCompletedSchema,
  deleteGroupsSchema,
  groupFormSchema,
  toggleGroupCompletedSchema,
  updateGroupSchema,
} from "@/admin/features/groups/groups.validate"
import type { AdminGroupWithPosts } from "@/admin/features/groups/types"
import type { AdminPost, AdminPostGroup } from "@/admin/features/posts"
import type { postGroups, posts } from "@/db/schema"

import { requireAdminSessionFn } from "./auth"

export type SerializableGroupPost = Omit<AdminPost, "content"> & {
  content: Record<string, never>
}

export type SerializableGroupWithPosts = Omit<AdminGroupWithPosts, "posts"> & {
  posts: SerializableGroupPost[]
}

function mapGroupBase(row: typeof postGroups.$inferSelect): AdminPostGroup {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    coverImage: row.coverImage,
    isCompleted: row.isCompleted,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function mapGroupPost(
  row: typeof posts.$inferSelect,
  group: AdminPostGroup
): SerializableGroupPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    coverImage: row.coverImage,
    coverImageAlt: row.coverImageAlt,
    groupId: row.groupId,
    groupOrder: row.groupOrder,
    group,
    status: row.status,
    publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
    readTime: row.readTime,
    isFeatured: row.isFeatured,
    content: {},
    categories: [],
    tags: [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function readGroupsFromDb(): Promise<
  SerializableGroupWithPosts[]
> {
  const [{ asc, desc, isNotNull }, { db }, { postGroups, posts }] =
    await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

  const [groupRows, postRows] = await Promise.all([
    db.select().from(postGroups).orderBy(desc(postGroups.updatedAt)),
    db
      .select()
      .from(posts)
      .where(isNotNull(posts.groupId))
      .orderBy(asc(posts.groupOrder), asc(posts.createdAt)),
  ])

  const groupMap = new Map<string, SerializableGroupWithPosts>()
  for (const row of groupRows) {
    const base = mapGroupBase(row)
    groupMap.set(row.id, { ...base, posts: [] })
  }

  for (const postRow of postRows) {
    if (!postRow.groupId) continue
    const target = groupMap.get(postRow.groupId)
    if (!target) continue
    target.posts.push(mapGroupPost(postRow, target))
  }

  return Array.from(groupMap.values())
}

async function readSingleGroupWithPosts(
  row: typeof postGroups.$inferSelect
): Promise<SerializableGroupWithPosts> {
  const [{ asc, eq }, { db }, { posts }] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const base = mapGroupBase(row)
  const postRows = await db
    .select()
    .from(posts)
    .where(eq(posts.groupId, row.id))
    .orderBy(asc(posts.groupOrder), asc(posts.createdAt))

  return {
    ...base,
    posts: postRows.map((p) => mapGroupPost(p, base)),
  }
}

export const getGroupsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<SerializableGroupWithPosts[]> => {
    await requireAdminSessionFn()
    return readGroupsFromDb()
  }
)

export const createGroupFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => groupFormSchema.parse(data))
  .handler(async ({ data }): Promise<SerializableGroupWithPosts> => {
    await requireAdminSessionFn()

    const [{ randomUUID }, { eq }, { db }, { postGroups }] = await Promise.all([
      import("node:crypto"),
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [existingSlug] = await db
      .select({ id: postGroups.id })
      .from(postGroups)
      .where(eq(postGroups.slug, data.slug))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Series slug "${data.slug}" is already in use.`)
    }

    const [created] = await db
      .insert(postGroups)
      .values({
        id: `grp-${randomUUID()}`,
        title: data.title,
        slug: data.slug,
        description: data.description || null,
        coverImage: data.coverImage || null,
        isCompleted: data.isCompleted,
      })
      .returning()

    return { ...mapGroupBase(created), posts: [] }
  })

export const updateGroupFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => updateGroupSchema.parse(data))
  .handler(async ({ data }): Promise<SerializableGroupWithPosts> => {
    await requireAdminSessionFn()

    const [{ and, eq, ne }, { db }, { postGroups }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [existingSlug] = await db
      .select({ id: postGroups.id })
      .from(postGroups)
      .where(and(eq(postGroups.slug, data.slug), ne(postGroups.id, data.id)))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Series slug "${data.slug}" is already in use.`)
    }

    const [updated] = await db
      .update(postGroups)
      .set({
        title: data.title,
        slug: data.slug,
        description: data.description || null,
        coverImage: data.coverImage || null,
        isCompleted: data.isCompleted,
        updatedAt: new Date(),
      })
      .where(eq(postGroups.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Series not found.")
    }

    return readSingleGroupWithPosts(updated)
  })

export const toggleGroupCompletedFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => toggleGroupCompletedSchema.parse(data))
  .handler(async ({ data }): Promise<SerializableGroupWithPosts> => {
    await requireAdminSessionFn()

    const [{ eq }, { db }, { postGroups }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [existing] = await db
      .select()
      .from(postGroups)
      .where(eq(postGroups.id, data.id))
      .limit(1)

    if (!existing) {
      throw new Error("Series not found.")
    }

    const [updated] = await db
      .update(postGroups)
      .set({
        isCompleted: !existing.isCompleted,
        updatedAt: new Date(),
      })
      .where(eq(postGroups.id, data.id))
      .returning()

    return readSingleGroupWithPosts(updated)
  })

export const bulkSetGroupsCompletedFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => bulkSetGroupsCompletedSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { postGroups }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db
      .update(postGroups)
      .set({
        isCompleted: data.isCompleted,
        updatedAt: new Date(),
      })
      .where(inArray(postGroups.id, data.ids))
  })

export const deleteGroupsFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteGroupsSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { postGroups }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db.delete(postGroups).where(inArray(postGroups.id, data.ids))
  })
