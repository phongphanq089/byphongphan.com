import { createServerFn } from "@tanstack/react-start"

import {
  bulkSetPostsStatusSchema,
  changePostStatusSchema,
  deletePostsSchema,
  duplicatePostSchema,
  getPostEditorSchema,
  listPostsSchema,
  postFormSchema,
  togglePostFeaturedSchema,
  updatePostSchema,
} from "@/admin/features/posts/posts.validate"
import type {
  AdminCategory,
  AdminPost,
  AdminPostGroup,
  AdminTag,
} from "@/admin/features/posts/types"
import type { categories, postGroups, posts, tags } from "@/db/schema"
import {
  buildPaginationMeta,
  computePaginationOffset,
  type PaginationMeta,
} from "@/shared/lib/pagination"

import { requireAdminSessionFn } from "./auth"

export type SerializablePost = Omit<AdminPost, "content"> & {
  content: Record<string, never>
}

export interface PostsCatalogData {
  posts: SerializablePost[]
  categories: AdminCategory[]
  tags: AdminTag[]
  groups: AdminPostGroup[]
}

export interface PostsPageStats {
  total: number
  published: number
  draft: number
  archived: number
  featured: number
  inSeries: number
}

export interface PostsPageData {
  posts: SerializablePost[]
  categories: AdminCategory[]
  tags: AdminTag[]
  groups: AdminPostGroup[]
  stats: PostsPageStats
  pagination: PaginationMeta
}

export interface PostEditorData {
  post: SerializablePost | null
  categories: AdminCategory[]
  tags: AdminTag[]
  groups: AdminPostGroup[]
}

function mapCategoryRow(row: typeof categories.$inferSelect): AdminCategory {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    color: row.color,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function mapTagRow(row: typeof tags.$inferSelect): AdminTag {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function mapGroupRow(row: typeof postGroups.$inferSelect): AdminPostGroup {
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

function mapPostRow(
  row: typeof posts.$inferSelect,
  group: AdminPostGroup | null,
  postCats: AdminCategory[],
  postTagsList: AdminTag[]
): SerializablePost {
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
    content: row.content as Record<string, never>,
    categories: postCats,
    tags: postTagsList,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function parsePublishedAt(value: string): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export async function readPostsCatalogFromDb(options?: {
  publishedOnly?: boolean
}): Promise<PostsCatalogData> {
  const [
    { asc, desc, eq },
    { db },
    { categories, postCategories, postGroups, posts, postTags, tags },
  ] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const [postRows, categoryRows, tagRows, groupRows, postCatRows, postTagRows] =
    await Promise.all([
      options?.publishedOnly
        ? db
            .select()
            .from(posts)
            .where(eq(posts.status, "published"))
            .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
        : db
            .select()
            .from(posts)
            .orderBy(desc(posts.publishedAt), desc(posts.createdAt)),
      db.select().from(categories).orderBy(asc(categories.title)),
      db.select().from(tags).orderBy(asc(tags.title)),
      db.select().from(postGroups).orderBy(asc(postGroups.title)),
      db.select().from(postCategories),
      db.select().from(postTags),
    ])

  const mappedCategories = categoryRows.map(mapCategoryRow)
  const mappedTags = tagRows.map(mapTagRow)
  const mappedGroups = groupRows.map(mapGroupRow)

  const catMap = new Map(mappedCategories.map((c) => [c.id, c]))
  const tagMap = new Map(mappedTags.map((t) => [t.id, t]))
  const groupMap = new Map(mappedGroups.map((g) => [g.id, g]))

  const catsByPost = new Map<string, AdminCategory[]>()
  for (const link of postCatRows) {
    const cat = catMap.get(link.categoryId)
    if (!cat) continue
    const list = catsByPost.get(link.postId) ?? []
    list.push(cat)
    catsByPost.set(link.postId, list)
  }

  const tagsByPost = new Map<string, AdminTag[]>()
  for (const link of postTagRows) {
    const tag = tagMap.get(link.tagId)
    if (!tag) continue
    const list = tagsByPost.get(link.postId) ?? []
    list.push(tag)
    tagsByPost.set(link.postId, list)
  }

  return {
    posts: postRows.map((row) =>
      mapPostRow(
        row,
        row.groupId ? (groupMap.get(row.groupId) ?? null) : null,
        catsByPost.get(row.id) ?? [],
        tagsByPost.get(row.id) ?? []
      )
    ),
    categories: mappedCategories,
    tags: mappedTags,
    groups: mappedGroups,
  }
}

async function hydrateSinglePost(
  row: typeof posts.$inferSelect
): Promise<SerializablePost> {
  const [
    { eq },
    { db },
    { categories, postCategories, postGroups, postTags, tags },
  ] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const [groupRows, catLinks, tagLinks] = await Promise.all([
    row.groupId
      ? db
          .select()
          .from(postGroups)
          .where(eq(postGroups.id, row.groupId))
          .limit(1)
      : Promise.resolve([]),
    db
      .select({ category: categories })
      .from(postCategories)
      .innerJoin(categories, eq(postCategories.categoryId, categories.id))
      .where(eq(postCategories.postId, row.id)),
    db
      .select({ tag: tags })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(eq(postTags.postId, row.id)),
  ])

  return mapPostRow(
    row,
    groupRows[0] ? mapGroupRow(groupRows[0]) : null,
    catLinks.map((item) => mapCategoryRow(item.category)),
    tagLinks.map((item) => mapTagRow(item.tag))
  )
}

export async function readPublishedPostBySlugFromDb(
  slug: string
): Promise<SerializablePost | null> {
  const [{ and, eq }, { db }, { posts }] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const [row] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
    .limit(1)

  if (!row) return null
  return hydrateSinglePost(row)
}

export const getPostsCatalogFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<PostsCatalogData> => {
    await requireAdminSessionFn()
    return readPostsCatalogFromDb()
  }
)

export const getPostsPageFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => listPostsSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<PostsPageData> => {
    await requireAdminSessionFn()

    const [
      { and, asc, desc, eq, ilike, inArray, isNotNull, isNull, or, sql },
      { db },
      { categories, postCategories, postGroups, posts, postTags, tags },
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
    if (data.status !== "all") {
      conditions.push(eq(posts.status, data.status))
    }
    if (data.featuredOnly) {
      conditions.push(eq(posts.isFeatured, true))
    }
    if (data.groupId === "none") {
      conditions.push(isNull(posts.groupId))
    } else if (data.groupId !== "all") {
      conditions.push(eq(posts.groupId, data.groupId))
    }
    if (data.categoryId !== "all") {
      conditions.push(
        inArray(
          posts.id,
          db
            .select({ postId: postCategories.postId })
            .from(postCategories)
            .where(eq(postCategories.categoryId, data.categoryId))
        )
      )
    }

    const search = data.search.trim()
    if (search) {
      const pattern = `%${search.replace(/[%_\\]/g, "\\$&")}%`
      conditions.push(
        or(
          ilike(posts.title, pattern),
          ilike(posts.slug, pattern),
          ilike(posts.excerpt, pattern),
          inArray(
            posts.id,
            db
              .select({ postId: postCategories.postId })
              .from(postCategories)
              .innerJoin(
                categories,
                eq(postCategories.categoryId, categories.id)
              )
              .where(ilike(categories.title, pattern))
          ),
          inArray(
            posts.id,
            db
              .select({ postId: postTags.postId })
              .from(postTags)
              .innerJoin(tags, eq(postTags.tagId, tags.id))
              .where(ilike(tags.title, pattern))
          ),
          inArray(
            posts.groupId,
            db
              .select({ id: postGroups.id })
              .from(postGroups)
              .where(ilike(postGroups.title, pattern))
          )
        )
      )
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const sortCol =
      data.sortBy === "updatedAt"
        ? posts.updatedAt
        : data.sortBy === "title"
          ? posts.title
          : data.sortBy === "readTime"
            ? posts.readTime
            : posts.publishedAt
    const orderExpr =
      data.sortDir === "asc"
        ? [asc(sortCol), asc(posts.createdAt)]
        : [desc(sortCol), desc(posts.createdAt)]

    const [countRows, statsRows, pageRows, categoryRows, tagRows, groupRows] =
      await Promise.all([
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(posts)
          .where(whereClause),
        db
          .select({
            total: sql<number>`count(*)::int`,
            published: sql<number>`count(*) filter (where ${posts.status} = 'published')::int`,
            draft: sql<number>`count(*) filter (where ${posts.status} = 'draft')::int`,
            archived: sql<number>`count(*) filter (where ${posts.status} = 'archived')::int`,
            featured: sql<number>`count(*) filter (where ${posts.isFeatured} = true)::int`,
            inSeries: sql<number>`count(*) filter (where ${isNotNull(posts.groupId)})::int`,
          })
          .from(posts),
        db
          .select()
          .from(posts)
          .where(whereClause)
          .orderBy(...orderExpr)
          .limit(safePageSize)
          .offset(offset),
        db.select().from(categories).orderBy(asc(categories.title)),
        db.select().from(tags).orderBy(asc(tags.title)),
        db.select().from(postGroups).orderBy(asc(postGroups.title)),
      ])

    const totalFiltered = countRows[0]?.count ?? 0
    const statsRow = statsRows[0]
    const stats: PostsPageStats = {
      total: statsRow?.total ?? 0,
      published: statsRow?.published ?? 0,
      draft: statsRow?.draft ?? 0,
      archived: statsRow?.archived ?? 0,
      featured: statsRow?.featured ?? 0,
      inSeries: statsRow?.inSeries ?? 0,
    }

    const mappedCategories = categoryRows.map(mapCategoryRow)
    const mappedTags = tagRows.map(mapTagRow)
    const mappedGroups = groupRows.map(mapGroupRow)

    const pageIds = pageRows.map((row) => row.id)
    const [postCatRows, postTagRows] =
      pageIds.length > 0
        ? await Promise.all([
            db
              .select()
              .from(postCategories)
              .where(inArray(postCategories.postId, pageIds)),
            db.select().from(postTags).where(inArray(postTags.postId, pageIds)),
          ])
        : [[], []]

    const catMap = new Map(mappedCategories.map((c) => [c.id, c]))
    const tagMap = new Map(mappedTags.map((t) => [t.id, t]))
    const groupMap = new Map(mappedGroups.map((g) => [g.id, g]))

    const catsByPost = new Map<string, AdminCategory[]>()
    for (const link of postCatRows) {
      const cat = catMap.get(link.categoryId)
      if (!cat) continue
      const list = catsByPost.get(link.postId) ?? []
      list.push(cat)
      catsByPost.set(link.postId, list)
    }

    const tagsByPost = new Map<string, AdminTag[]>()
    for (const link of postTagRows) {
      const tag = tagMap.get(link.tagId)
      if (!tag) continue
      const list = tagsByPost.get(link.postId) ?? []
      list.push(tag)
      tagsByPost.set(link.postId, list)
    }

    return {
      posts: pageRows.map((row) =>
        mapPostRow(
          row,
          row.groupId ? (groupMap.get(row.groupId) ?? null) : null,
          catsByPost.get(row.id) ?? [],
          tagsByPost.get(row.id) ?? []
        )
      ),
      categories: mappedCategories,
      tags: mappedTags,
      groups: mappedGroups,
      stats,
      pagination: buildPaginationMeta(safePage, safePageSize, totalFiltered),
    }
  })

export const getPostEditorDataFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => getPostEditorSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<PostEditorData> => {
    await requireAdminSessionFn()

    const [{ asc, eq }, { db }, { categories, postGroups, posts, tags }] =
      await Promise.all([
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [categoryRows, tagRows, groupRows, postRows] = await Promise.all([
      db.select().from(categories).orderBy(asc(categories.title)),
      db.select().from(tags).orderBy(asc(tags.title)),
      db.select().from(postGroups).orderBy(asc(postGroups.title)),
      data.postId
        ? db.select().from(posts).where(eq(posts.id, data.postId)).limit(1)
        : Promise.resolve([]),
    ])

    const post = postRows[0] ? await hydrateSinglePost(postRows[0]) : null

    return {
      post,
      categories: categoryRows.map(mapCategoryRow),
      tags: tagRows.map(mapTagRow),
      groups: groupRows.map(mapGroupRow),
    }
  })

export const createPostFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => postFormSchema.parse(data))
  .handler(async ({ data }): Promise<SerializablePost> => {
    const session = await requireAdminSessionFn()

    const [
      { randomUUID },
      { eq },
      { db },
      { postCategories, posts, postTags },
    ] = await Promise.all([
      import("node:crypto"),
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [existingSlug] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.slug, data.slug))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Slug "${data.slug}" is already in use.`)
    }

    const postId = `post-${randomUUID()}`

    const [created] = await db
      .insert(posts)
      .values({
        id: postId,
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || null,
        coverImage: data.coverImage || null,
        coverImageAlt: data.coverImageAlt || null,
        groupId: data.groupId || null,
        groupOrder: data.groupId ? data.groupOrder : null,
        status: data.status,
        publishedAt: parsePublishedAt(data.publishedAt),
        readTime: data.readTime,
        isFeatured: data.isFeatured,
        content: data.content,
        authorId: session.user.id,
      })
      .returning()

    const uniqueCategoryIds = Array.from(new Set(data.categoryIds))
    const uniqueTagIds = Array.from(new Set(data.tagIds))

    await Promise.all([
      uniqueCategoryIds.length > 0
        ? db.insert(postCategories).values(
            uniqueCategoryIds.map((categoryId) => ({
              postId,
              categoryId,
            }))
          )
        : Promise.resolve(),
      uniqueTagIds.length > 0
        ? db.insert(postTags).values(
            uniqueTagIds.map((tagId) => ({
              postId,
              tagId,
            }))
          )
        : Promise.resolve(),
    ])

    return hydrateSinglePost(created)
  })

export const updatePostFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => updatePostSchema.parse(data))
  .handler(async ({ data }): Promise<SerializablePost> => {
    await requireAdminSessionFn()

    const [{ and, eq, ne }, { db }, { postCategories, posts, postTags }] =
      await Promise.all([
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [existingSlug] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(and(eq(posts.slug, data.slug), ne(posts.id, data.id)))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Slug "${data.slug}" is already in use.`)
    }

    const [updated] = await db
      .update(posts)
      .set({
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt || null,
        coverImage: data.coverImage || null,
        coverImageAlt: data.coverImageAlt || null,
        groupId: data.groupId || null,
        groupOrder: data.groupId ? data.groupOrder : null,
        status: data.status,
        publishedAt: parsePublishedAt(data.publishedAt),
        readTime: data.readTime,
        isFeatured: data.isFeatured,
        content: data.content,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Article not found.")
    }

    await Promise.all([
      db.delete(postCategories).where(eq(postCategories.postId, data.id)),
      db.delete(postTags).where(eq(postTags.postId, data.id)),
    ])

    const uniqueCategoryIds = Array.from(new Set(data.categoryIds))
    const uniqueTagIds = Array.from(new Set(data.tagIds))

    await Promise.all([
      uniqueCategoryIds.length > 0
        ? db.insert(postCategories).values(
            uniqueCategoryIds.map((categoryId) => ({
              postId: data.id,
              categoryId,
            }))
          )
        : Promise.resolve(),
      uniqueTagIds.length > 0
        ? db.insert(postTags).values(
            uniqueTagIds.map((tagId) => ({
              postId: data.id,
              tagId,
            }))
          )
        : Promise.resolve(),
    ])

    return hydrateSinglePost(updated)
  })

export const changePostStatusFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => changePostStatusSchema.parse(data))
  .handler(async ({ data }): Promise<SerializablePost> => {
    await requireAdminSessionFn()

    const [{ eq }, { db }, { posts }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const now = new Date()
    const [updated] = await db
      .update(posts)
      .set({
        status: data.status,
        ...(data.status === "published" ? { publishedAt: now } : {}),
        updatedAt: now,
      })
      .where(eq(posts.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Article not found.")
    }

    return hydrateSinglePost(updated)
  })

export const bulkSetPostsStatusFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => bulkSetPostsStatusSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { posts }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const now = new Date()
    await db
      .update(posts)
      .set({
        status: data.status,
        ...(data.status === "published" ? { publishedAt: now } : {}),
        updatedAt: now,
      })
      .where(inArray(posts.id, data.ids))
  })

export const togglePostFeaturedFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => togglePostFeaturedSchema.parse(data))
  .handler(async ({ data }): Promise<SerializablePost> => {
    await requireAdminSessionFn()

    const [{ eq }, { db }, { posts }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [existing] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, data.id))
      .limit(1)

    if (!existing) {
      throw new Error("Article not found.")
    }

    const [updated] = await db
      .update(posts)
      .set({
        isFeatured: !existing.isFeatured,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, data.id))
      .returning()

    return hydrateSinglePost(updated)
  })

export const duplicatePostFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => duplicatePostSchema.parse(data))
  .handler(async ({ data }): Promise<SerializablePost> => {
    const session = await requireAdminSessionFn()

    const [
      { randomUUID },
      { eq },
      { db },
      { postCategories, posts, postTags },
    ] = await Promise.all([
      import("node:crypto"),
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [source] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, data.id))
      .limit(1)

    if (!source) {
      throw new Error("Article not found.")
    }

    const suffix = randomUUID().slice(0, 6)
    const newId = `post-${randomUUID()}`

    const [created] = await db
      .insert(posts)
      .values({
        id: newId,
        title: `${source.title} (Copy)`,
        slug: `${source.slug}-copy-${suffix}`,
        excerpt: source.excerpt,
        coverImage: source.coverImage,
        coverImageAlt: source.coverImageAlt,
        groupId: source.groupId,
        groupOrder: source.groupOrder,
        status: "draft",
        publishedAt: new Date(),
        readTime: source.readTime,
        isFeatured: false,
        content: source.content,
        authorId: session.user.id,
      })
      .returning()

    const [catLinks, tagLinks] = await Promise.all([
      db
        .select()
        .from(postCategories)
        .where(eq(postCategories.postId, source.id)),
      db.select().from(postTags).where(eq(postTags.postId, source.id)),
    ])

    await Promise.all([
      catLinks.length > 0
        ? db.insert(postCategories).values(
            catLinks.map((c) => ({
              postId: newId,
              categoryId: c.categoryId,
            }))
          )
        : Promise.resolve(),
      tagLinks.length > 0
        ? db.insert(postTags).values(
            tagLinks.map((t) => ({
              postId: newId,
              tagId: t.tagId,
            }))
          )
        : Promise.resolve(),
    ])

    return hydrateSinglePost(created)
  })

export const deletePostsFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deletePostsSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { posts }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db.delete(posts).where(inArray(posts.id, data.ids))
  })
