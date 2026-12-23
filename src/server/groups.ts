import { createServerFn } from "@tanstack/react-start"

import {
  bulkSetGroupsCompletedSchema,
  deleteGroupsSchema,
  groupFormSchema,
  listGroupsPageSchema,
  toggleGroupCompletedSchema,
  updateGroupSchema,
} from "@/admin/features/groups/groups.validate"
import type { AdminGroupWithPosts } from "@/admin/features/groups/types"
import type { AdminPost, AdminPostGroup } from "@/admin/features/posts"
import type { postGroups, posts } from "@/db/schema"
import {
  buildPaginationMeta,
  computePaginationOffset,
  type PaginationMeta,
} from "@/shared/lib/pagination"

import { requireAdminSessionFn } from "./auth"

export type SerializableGroupPost = Omit<AdminPost, "content"> & {
  content: Record<string, never>
}

export type SerializableGroupWithPosts = Omit<AdminGroupWithPosts, "posts"> & {
  posts: SerializableGroupPost[]
}

export interface GroupsPageStats {
  total: number
  completed: number
  ongoing: number
  groupedArticles: number
}

export interface GroupsPageData {
  items: SerializableGroupWithPosts[]
  pagination: PaginationMeta
  stats: GroupsPageStats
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

export const getGroupsPageFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => listGroupsPageSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<GroupsPageData> => {
    await requireAdminSessionFn()

    const [
      { and, asc, desc, eq, ilike, inArray, isNotNull, or, sql },
      { db },
      { postGroups, posts },
    ] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const { safePage, safePageSize, offset } = computePaginationOffset(
      data.page,
      data.pageSize
    )

    const conditions = []
    if (data.completion === "completed") {
      conditions.push(eq(postGroups.isCompleted, true))
    } else if (data.completion === "ongoing") {
      conditions.push(eq(postGroups.isCompleted, false))
    }

    const search = data.search.trim()
    if (search) {
      const pattern = `%${search.replace(/[%_\\]/g, "\\$&")}%`
      conditions.push(
        or(
          ilike(postGroups.title, pattern),
          ilike(postGroups.slug, pattern),
          ilike(postGroups.description, pattern)
        )
      )
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const sortCol =
      data.sortBy === "title"
        ? postGroups.title
        : data.sortBy === "createdAt"
          ? postGroups.createdAt
          : data.sortBy === "isCompleted"
            ? postGroups.isCompleted
            : postGroups.updatedAt
    const orderExpr =
      data.sortDir === "asc"
        ? [asc(sortCol), desc(postGroups.updatedAt)]
        : [desc(sortCol), desc(postGroups.updatedAt)]

    const [filteredCountRows, statsRows, groupedPostsRows, pageRows] =
      await Promise.all([
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(postGroups)
          .where(whereClause),
        db
          .select({
            total: sql<number>`count(*)::int`,
            completed: sql<number>`count(*) filter (where ${postGroups.isCompleted} = true)::int`,
            ongoing: sql<number>`count(*) filter (where ${postGroups.isCompleted} = false)::int`,
          })
          .from(postGroups),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(posts)
          .where(isNotNull(posts.groupId)),
        db
          .select()
          .from(postGroups)
          .where(whereClause)
          .orderBy(...orderExpr)
          .limit(safePageSize)
          .offset(offset),
      ])

    const pageIds = pageRows.map((row) => row.id)
    const postRows =
      pageIds.length > 0
        ? await db
            .select()
            .from(posts)
            .where(inArray(posts.groupId, pageIds))
            .orderBy(asc(posts.groupOrder), asc(posts.createdAt))
        : []

    const groupMap = new Map<string, SerializableGroupWithPosts>()
    for (const row of pageRows) {
      const base = mapGroupBase(row)
      groupMap.set(row.id, { ...base, posts: [] })
    }
    for (const postRow of postRows) {
      if (!postRow.groupId) continue
      const target = groupMap.get(postRow.groupId)
      if (!target) continue
      target.posts.push(mapGroupPost(postRow, target))
    }

    const statsRow = statsRows[0]
    return {
      items: Array.from(groupMap.values()),
      pagination: buildPaginationMeta(
        safePage,
        safePageSize,
        filteredCountRows[0]?.count ?? 0
      ),
      stats: {
        total: statsRow?.total ?? 0,
        completed: statsRow?.completed ?? 0,
        ongoing: statsRow?.ongoing ?? 0,
        groupedArticles: groupedPostsRows[0]?.count ?? 0,
      },
    }
  })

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
