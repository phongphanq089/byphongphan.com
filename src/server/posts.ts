import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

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
  row: Omit<typeof posts.$inferSelect, "content" | "authorId"> & {
    content?: unknown
  },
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
    content: (row.content ?? {}) as Record<string, never>,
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

// ── Public Blog & Home Preview Server Functions ─────────────────────────

export interface PublicSeriesPostItem {
  id: string
  title: string
  slug: string
  groupOrder: number | null
  readTime: number
  publishedAt: string
}

export interface PublicBlogPostDetailData {
  post: SerializablePost
  seriesPosts: PublicSeriesPostItem[]
  relatedPosts: SerializablePost[]
}

export interface HomeWritingPreviewPost {
  id: string
  title: string
  slug: string
  publishedAt: string
  readTime: number
}

export interface HomeWritingPreviewData {
  recentPosts: HomeWritingPreviewPost[]
  postsCount: number
  resourcesCount: number
}

export const getPublicBlogCatalogFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<PostsCatalogData> => {
    const catalog = await readPostsCatalogFromDb({ publishedOnly: true })

    const usedCatIds = new Set<string>()
    const usedTagIds = new Set<string>()
    const usedGroupIds = new Set<string>()

    const strippedPosts: SerializablePost[] = catalog.posts.map((post) => {
      for (const cat of post.categories) usedCatIds.add(cat.id)
      for (const tag of post.tags) usedTagIds.add(tag.id)
      if (post.groupId) usedGroupIds.add(post.groupId)

      return {
        ...post,
        content: {} as Record<string, never>,
      }
    })

    return {
      posts: strippedPosts,
      categories: catalog.categories.filter((c) => usedCatIds.has(c.id)),
      tags: catalog.tags.filter((t) => usedTagIds.has(t.id)),
      groups: catalog.groups.filter((g) => usedGroupIds.has(g.id)),
    }
  }
)

export const getPublicBlogPostBySlugFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => {
    const raw =
      typeof data === "object" && data !== null && "slug" in data
        ? String((data as { slug: unknown }).slug ?? "")
        : ""
    const slug = raw.trim()
    if (!slug) {
      throw new Error("Article slug is required.")
    }
    return { slug }
  })
  .handler(async ({ data }): Promise<PublicBlogPostDetailData | null> => {
    const post = await readPublishedPostBySlugFromDb(data.slug)
    if (!post) return null

    const [{ and, asc, desc, eq, ne }, { db }, { posts }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [seriesRows, publishedCatalog] = await Promise.all([
      post.groupId
        ? db
            .select({
              id: posts.id,
              title: posts.title,
              slug: posts.slug,
              groupOrder: posts.groupOrder,
              readTime: posts.readTime,
              publishedAt: posts.publishedAt,
              createdAt: posts.createdAt,
            })
            .from(posts)
            .where(
              and(
                eq(posts.groupId, post.groupId),
                eq(posts.status, "published")
              )
            )
            .orderBy(
              asc(posts.groupOrder),
              asc(posts.publishedAt),
              asc(posts.createdAt)
            )
        : Promise.resolve([]),
      db
        .select()
        .from(posts)
        .where(and(eq(posts.status, "published"), ne(posts.id, post.id)))
        .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
        .limit(12),
    ])

    const seriesPosts: PublicSeriesPostItem[] = seriesRows.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      groupOrder: row.groupOrder,
      readTime: row.readTime,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
    }))

    // Hydrate candidate related posts & prioritize shared categories
    const hydratedCandidates = await Promise.all(
      publishedCatalog.map(async (row) => {
        const hydrated = await hydrateSinglePost(row)
        return {
          ...hydrated,
          content: {} as Record<string, never>,
        }
      })
    )

    const currentCatIds = new Set(post.categories.map((c) => c.id))
    const sortedRelated = hydratedCandidates.sort((a, b) => {
      const aOverlap = a.categories.filter((c) =>
        currentCatIds.has(c.id)
      ).length
      const bOverlap = b.categories.filter((c) =>
        currentCatIds.has(c.id)
      ).length
      if (bOverlap !== aOverlap) return bOverlap - aOverlap
      return (
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )
    })

    return {
      post,
      seriesPosts,
      relatedPosts: sortedRelated.slice(0, 3),
    }
  })

export const getHomeWritingPreviewFn = createServerFn({
  method: "GET",
}).handler(async (): Promise<HomeWritingPreviewData> => {
  const [{ desc, eq, sql }, { db }, { posts, resources }] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const [recentRows, postsCountRows, resourcesCountRows] = await Promise.all([
    db
      .select({
        id: posts.id,
        title: posts.title,
        slug: posts.slug,
        publishedAt: posts.publishedAt,
        createdAt: posts.createdAt,
        readTime: posts.readTime,
      })
      .from(posts)
      .where(eq(posts.status, "published"))
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(3),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(posts)
      .where(eq(posts.status, "published")),
    db.select({ count: sql<number>`count(*)::int` }).from(resources),
  ])

  return {
    recentPosts: recentRows.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
      readTime: row.readTime,
    })),
    postsCount: postsCountRows[0]?.count ?? 0,
    resourcesCount: resourcesCountRows[0]?.count ?? 0,
  }
})

export const publicBlogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(10),
  search: z.string().trim().max(80).default(""),
  category: z.string().trim().max(80).default("all"),
  series: z.string().trim().max(80).default("all"),
})

export type PublicBlogQueryInput = z.input<typeof publicBlogQuerySchema>

export interface PublicBlogPageData {
  posts: SerializablePost[]
  featuredPost: SerializablePost | null
  categories: AdminCategory[]
  groups: AdminPostGroup[]
  totalPosts: number
  pagination: PaginationMeta
}

export async function readPublicBlogPageFromDb(
  rawInput?: PublicBlogQueryInput
): Promise<PublicBlogPageData> {
  const input = publicBlogQuerySchema.parse(rawInput ?? {})

  const [
    { and, asc, desc, eq, ilike, inArray, ne, or, sql },
    { db },
    { categories, postCategories, postGroups, posts, postTags, tags },
  ] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const postSummaryColumns = {
    id: posts.id,
    title: posts.title,
    slug: posts.slug,
    excerpt: posts.excerpt,
    coverImage: posts.coverImage,
    coverImageAlt: posts.coverImageAlt,
    groupId: posts.groupId,
    groupOrder: posts.groupOrder,
    status: posts.status,
    publishedAt: posts.publishedAt,
    readTime: posts.readTime,
    isFeatured: posts.isFeatured,
    createdAt: posts.createdAt,
    updatedAt: posts.updatedAt,
  }

  type PostSummaryRow = Omit<typeof posts.$inferSelect, "content" | "authorId">

  const search = input.search.trim()
  const hasFilters =
    search.length > 0 ||
    (input.category && input.category !== "all") ||
    (input.series && input.series !== "all")

  const baseConditions = [eq(posts.status, "published")]
  if (input.category && input.category !== "all") {
    baseConditions.push(
      inArray(
        posts.id,
        db
          .select({ postId: postCategories.postId })
          .from(postCategories)
          .innerJoin(categories, eq(postCategories.categoryId, categories.id))
          .where(eq(categories.slug, input.category))
      )
    )
  }
  if (input.series && input.series !== "all") {
    baseConditions.push(
      inArray(
        posts.groupId,
        db
          .select({ id: postGroups.id })
          .from(postGroups)
          .where(eq(postGroups.slug, input.series))
      )
    )
  }
  if (search) {
    const pattern = `%${search.replace(/[%_\\]/g, "\\$&")}%`
    const searchFilter = or(
      ilike(posts.title, pattern),
      ilike(posts.excerpt, pattern),
      inArray(
        posts.id,
        db
          .select({ postId: postCategories.postId })
          .from(postCategories)
          .innerJoin(categories, eq(postCategories.categoryId, categories.id))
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
    if (searchFilter) {
      baseConditions.push(searchFilter)
    }
  }

  const baseWhereClause = and(...baseConditions)
  const optimisticOffset = (input.page - 1) * input.pageSize
  const canPrefetchPage = input.page === 1

  // Run featured lookup, counts, filter metadata, and page-1 rows in a single parallel batch
  const [
    featuredRows,
    filteredCountRows,
    totalCountRows,
    usedCategoryRows,
    usedGroupRows,
    prefetchedPageRows,
  ] = await Promise.all([
    !hasFilters
      ? db
          .select(postSummaryColumns)
          .from(posts)
          .where(and(eq(posts.status, "published"), eq(posts.isFeatured, true)))
          .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
          .limit(1)
      : Promise.resolve([] as PostSummaryRow[]),
    hasFilters
      ? db
          .select({ count: sql<number>`count(*)::int` })
          .from(posts)
          .where(baseWhereClause)
      : Promise.resolve(null),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(posts)
      .where(eq(posts.status, "published")),
    db
      .selectDistinct({ category: categories })
      .from(categories)
      .innerJoin(postCategories, eq(postCategories.categoryId, categories.id))
      .innerJoin(posts, eq(postCategories.postId, posts.id))
      .where(eq(posts.status, "published"))
      .orderBy(asc(categories.title)),
    db
      .selectDistinct({ group: postGroups })
      .from(postGroups)
      .innerJoin(posts, eq(posts.groupId, postGroups.id))
      .where(eq(posts.status, "published"))
      .orderBy(asc(postGroups.title)),
    canPrefetchPage
      ? db
          .select(postSummaryColumns)
          .from(posts)
          .where(baseWhereClause)
          .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
          .limit(hasFilters ? input.pageSize : input.pageSize + 1)
          .offset(optimisticOffset)
      : Promise.resolve(null),
  ])

  const featuredRow: PostSummaryRow | null = featuredRows[0] ?? null
  const totalPosts = totalCountRows[0]?.count ?? 0
  const filteredTotal = hasFilters
    ? (filteredCountRows?.[0]?.count ?? 0)
    : featuredRow
      ? Math.max(0, totalPosts - 1)
      : totalPosts

  const pagination = buildPaginationMeta(
    input.page,
    input.pageSize,
    filteredTotal
  )
  const { safePageSize, offset } = computePaginationOffset(
    pagination.page,
    pagination.pageSize
  )

  let pageRows: PostSummaryRow[]
  if (filteredTotal === 0) {
    pageRows = []
  } else if (prefetchedPageRows && pagination.page === input.page) {
    pageRows = featuredRow
      ? prefetchedPageRows
          .filter((row) => row.id !== featuredRow.id)
          .slice(0, safePageSize)
      : prefetchedPageRows.slice(0, safePageSize)
  } else {
    const pageWhereClause = featuredRow
      ? and(...baseConditions, ne(posts.id, featuredRow.id))
      : baseWhereClause
    pageRows = await db
      .select(postSummaryColumns)
      .from(posts)
      .where(pageWhereClause)
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(safePageSize)
      .offset(offset)
  }

  // Hydrate categories & tags for featured + page rows in one parallel batch
  const includeFeatured = Boolean(featuredRow && pagination.page === 1)
  const rowsToHydrate =
    includeFeatured && featuredRow ? [featuredRow, ...pageRows] : pageRows

  let hydratedFeatured: SerializablePost | null = null
  let hydratedPosts: SerializablePost[] = []

  if (rowsToHydrate.length > 0) {
    const ids = rowsToHydrate.map((r) => r.id)
    const [catLinks, tagLinks] = await Promise.all([
      db
        .select({ postId: postCategories.postId, category: categories })
        .from(postCategories)
        .innerJoin(categories, eq(postCategories.categoryId, categories.id))
        .where(inArray(postCategories.postId, ids)),
      db
        .select({ postId: postTags.postId, tag: tags })
        .from(postTags)
        .innerJoin(tags, eq(postTags.tagId, tags.id))
        .where(inArray(postTags.postId, ids)),
    ])

    const groupMap = new Map(
      usedGroupRows.map((g) => [g.group.id, mapGroupRow(g.group)])
    )
    const catsByPost = new Map<string, AdminCategory[]>()
    for (const link of catLinks) {
      const list = catsByPost.get(link.postId) ?? []
      list.push(mapCategoryRow(link.category))
      catsByPost.set(link.postId, list)
    }
    const tagsByPost = new Map<string, AdminTag[]>()
    for (const link of tagLinks) {
      const list = tagsByPost.get(link.postId) ?? []
      list.push(mapTagRow(link.tag))
      tagsByPost.set(link.postId, list)
    }

    const toSerializable = (row: PostSummaryRow): SerializablePost =>
      mapPostRow(
        row,
        row.groupId ? (groupMap.get(row.groupId) ?? null) : null,
        catsByPost.get(row.id) ?? [],
        tagsByPost.get(row.id) ?? []
      )

    if (includeFeatured && featuredRow) {
      hydratedFeatured = toSerializable(featuredRow)
    }
    hydratedPosts = pageRows.map(toSerializable)
  }

  return {
    posts: hydratedPosts,
    featuredPost: hydratedFeatured,
    categories: usedCategoryRows.map((r) => mapCategoryRow(r.category)),
    groups: usedGroupRows.map((r) => mapGroupRow(r.group)),
    totalPosts,
    pagination,
  }
}

export const getPublicBlogPageFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => publicBlogQuerySchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<PublicBlogPageData> => {
    return readPublicBlogPageFromDb(data)
  })
