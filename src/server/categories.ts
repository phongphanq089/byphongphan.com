import { createServerFn } from "@tanstack/react-start"

import {
  categoryFormSchema,
  deleteCategoriesSchema,
  deleteTagsSchema,
  tagFormSchema,
  updateCategorySchema,
  updateTagSchema,
} from "@/admin/features/categories/categories.validate"
import type {
  AdminCategoryWithCount,
  AdminTagWithCount,
} from "@/admin/features/categories/types"
import type { categories, tags } from "@/db/schema"

import { requireAdminSessionFn } from "./auth"

export interface TaxonomyData {
  categories: AdminCategoryWithCount[]
  tags: AdminTagWithCount[]
}

function mapCategoryRow(
  row: typeof categories.$inferSelect,
  postsCount: number
): AdminCategoryWithCount {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    color: row.color,
    postsCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function mapTagRow(
  row: typeof tags.$inferSelect,
  postsCount: number
): AdminTagWithCount {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    postsCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function readTaxonomyFromDb(): Promise<TaxonomyData> {
  const [
    { desc, sql },
    { db },
    { categories, postCategories, postTags, tags },
  ] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const [categoryRows, tagRows, catCounts, tagCounts] = await Promise.all([
    db.select().from(categories).orderBy(desc(categories.createdAt)),
    db.select().from(tags).orderBy(desc(tags.createdAt)),
    db
      .select({
        categoryId: postCategories.categoryId,
        count: sql<number>`count(*)::int`,
      })
      .from(postCategories)
      .groupBy(postCategories.categoryId),
    db
      .select({
        tagId: postTags.tagId,
        count: sql<number>`count(*)::int`,
      })
      .from(postTags)
      .groupBy(postTags.tagId),
  ])

  const catCountMap = new Map(catCounts.map((c) => [c.categoryId, c.count]))
  const tagCountMap = new Map(tagCounts.map((t) => [t.tagId, t.count]))

  return {
    categories: categoryRows.map((row) =>
      mapCategoryRow(row, catCountMap.get(row.id) ?? 0)
    ),
    tags: tagRows.map((row) => mapTagRow(row, tagCountMap.get(row.id) ?? 0)),
  }
}

export const getTaxonomyFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<TaxonomyData> => {
    await requireAdminSessionFn()
    return readTaxonomyFromDb()
  }
)

export const createCategoryFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => categoryFormSchema.parse(data))
  .handler(async ({ data }): Promise<AdminCategoryWithCount> => {
    await requireAdminSessionFn()

    const [{ randomUUID }, { eq }, { db }, { categories }] = await Promise.all([
      import("node:crypto"),
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [existingSlug] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, data.slug))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Category slug "${data.slug}" is already in use.`)
    }

    const [created] = await db
      .insert(categories)
      .values({
        id: `cat-${randomUUID()}`,
        title: data.title,
        slug: data.slug,
        description: data.description || null,
        color: data.color,
      })
      .returning()

    return mapCategoryRow(created, 0)
  })

export const updateCategoryFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => updateCategorySchema.parse(data))
  .handler(async ({ data }): Promise<AdminCategoryWithCount> => {
    await requireAdminSessionFn()

    const [{ and, eq, ne, sql }, { db }, { categories, postCategories }] =
      await Promise.all([
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [existingSlug] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.slug, data.slug), ne(categories.id, data.id)))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Category slug "${data.slug}" is already in use.`)
    }

    const [updated] = await db
      .update(categories)
      .set({
        title: data.title,
        slug: data.slug,
        description: data.description || null,
        color: data.color,
        updatedAt: new Date(),
      })
      .where(eq(categories.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Category not found.")
    }

    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(postCategories)
      .where(eq(postCategories.categoryId, updated.id))

    return mapCategoryRow(updated, countRow?.count ?? 0)
  })

export const deleteCategoriesFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteCategoriesSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { categories }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db.delete(categories).where(inArray(categories.id, data.ids))
  })

export const createTagFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => tagFormSchema.parse(data))
  .handler(async ({ data }): Promise<AdminTagWithCount> => {
    await requireAdminSessionFn()

    const [{ randomUUID }, { eq }, { db }, { tags }] = await Promise.all([
      import("node:crypto"),
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [existingSlug] = await db
      .select({ id: tags.id })
      .from(tags)
      .where(eq(tags.slug, data.slug))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Tag slug "${data.slug}" is already in use.`)
    }

    const [created] = await db
      .insert(tags)
      .values({
        id: `tag-${randomUUID()}`,
        title: data.title,
        slug: data.slug,
        description: data.description || null,
      })
      .returning()

    return mapTagRow(created, 0)
  })

export const updateTagFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => updateTagSchema.parse(data))
  .handler(async ({ data }): Promise<AdminTagWithCount> => {
    await requireAdminSessionFn()

    const [{ and, eq, ne, sql }, { db }, { postTags, tags }] =
      await Promise.all([
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [existingSlug] = await db
      .select({ id: tags.id })
      .from(tags)
      .where(and(eq(tags.slug, data.slug), ne(tags.id, data.id)))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Tag slug "${data.slug}" is already in use.`)
    }

    const [updated] = await db
      .update(tags)
      .set({
        title: data.title,
        slug: data.slug,
        description: data.description || null,
        updatedAt: new Date(),
      })
      .where(eq(tags.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Tag not found.")
    }

    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(postTags)
      .where(eq(postTags.tagId, updated.id))

    return mapTagRow(updated, countRow?.count ?? 0)
  })

export const deleteTagsFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteTagsSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { tags }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db.delete(tags).where(inArray(tags.id, data.ids))
  })
