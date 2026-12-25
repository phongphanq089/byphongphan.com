import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

import {
  bulkSetResourcesFeaturedSchema,
  deleteResourceCategoriesSchema,
  deleteResourcesSchema,
  listResourcesPageSchema,
  resourceCategoryFormSchema,
  resourceFormSchema,
  toggleResourceFeaturedSchema,
  updateResourceCategorySchema,
  updateResourceSchema,
} from "@/admin/features/resources/resources.validate"
import type {
  AdminResource,
  AdminResourceCategory,
  AdminResourceCategoryWithCount,
} from "@/admin/features/resources/types"
import type { resourceCategories, resources } from "@/db/schema"
import {
  buildPaginationMeta,
  computePaginationOffset,
  type PaginationMeta,
} from "@/shared/lib/pagination"

import { requireAdminSessionFn } from "./auth"

export interface ResourcesCatalogData {
  resources: AdminResource[]
  categories: AdminResourceCategory[]
}

export interface ResourcesPageStats {
  total: number
  categoriesCount: number
  freeOrMit: number
  featured: number
}

export interface ResourcesPageData {
  items: AdminResource[]
  categories: AdminResourceCategoryWithCount[]
  pagination: PaginationMeta
  stats: ResourcesPageStats
}

function mapCategoryRow(
  row: typeof resourceCategories.$inferSelect
): AdminResourceCategory {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    icon: row.icon,
    color: row.color,
    order: row.order,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function mapResourceRow(
  row: typeof resources.$inferSelect,
  category: AdminResourceCategory
): AdminResource {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    url: row.url,
    description: row.description,
    coverImage: row.coverImage,
    coverImageAlt: row.coverImageAlt,
    logo: row.logo,
    categoryId: row.categoryId,
    category,
    pricing: row.pricing,
    isFeatured: row.isFeatured,
    publishedAt: row.publishedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function parsePublishedAt(value: string): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export async function readResourcesCatalogFromDb(): Promise<ResourcesCatalogData> {
  const [{ asc, desc }, { db }, { resourceCategories, resources }] =
    await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

  const [categoryRows, resourceRows] = await Promise.all([
    db
      .select()
      .from(resourceCategories)
      .orderBy(
        asc(resourceCategories.order),
        asc(resourceCategories.createdAt)
      ),
    db.select().from(resources).orderBy(desc(resources.publishedAt)),
  ])

  const categories = categoryRows.map(mapCategoryRow)
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]))

  const mappedResources: AdminResource[] = []
  for (const row of resourceRows) {
    const category = categoryMap.get(row.categoryId)
    if (!category) continue
    mappedResources.push(mapResourceRow(row, category))
  }

  return {
    resources: mappedResources,
    categories,
  }
}

export const getResourcesCatalogFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ResourcesCatalogData> => {
    await requireAdminSessionFn()
    return readResourcesCatalogFromDb()
  }
)

export const getResourcesPageFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => listResourcesPageSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<ResourcesPageData> => {
    await requireAdminSessionFn()

    const [
      { and, asc, desc, eq, ilike, inArray, or, sql },
      { db },
      { resourceCategories, resources },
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
    if (data.featuredOnly) {
      conditions.push(eq(resources.isFeatured, true))
    }
    if (data.categoryId !== "all") {
      conditions.push(eq(resources.categoryId, data.categoryId))
    }
    if (data.pricing !== "all") {
      conditions.push(eq(resources.pricing, data.pricing))
    }

    const search = data.search.trim()
    if (search) {
      const pattern = `%${search.replace(/[%_\\]/g, "\\$&")}%`
      conditions.push(
        or(
          ilike(resources.title, pattern),
          ilike(resources.slug, pattern),
          ilike(resources.url, pattern),
          ilike(resources.description, pattern),
          inArray(
            resources.categoryId,
            db
              .select({ id: resourceCategories.id })
              .from(resourceCategories)
              .where(ilike(resourceCategories.title, pattern))
          )
        )
      )
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const sortCol =
      data.sortBy === "title"
        ? resources.title
        : data.sortBy === "pricing"
          ? resources.pricing
          : data.sortBy === "updatedAt"
            ? resources.updatedAt
            : resources.publishedAt
    const orderExpr =
      data.sortDir === "asc"
        ? [asc(sortCol), desc(resources.createdAt)]
        : [desc(sortCol), desc(resources.createdAt)]

    const [
      filteredCountRows,
      statsRows,
      categoryRows,
      catCountsRows,
      pageRows,
    ] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(resources)
        .where(whereClause),
      db
        .select({
          total: sql<number>`count(*)::int`,
          freeOrMit: sql<number>`count(*) filter (where ${resources.pricing} in ('Free', 'MIT'))::int`,
          featured: sql<number>`count(*) filter (where ${resources.isFeatured} = true)::int`,
        })
        .from(resources),
      db
        .select()
        .from(resourceCategories)
        .orderBy(
          asc(resourceCategories.order),
          asc(resourceCategories.createdAt)
        ),
      db
        .select({
          categoryId: resources.categoryId,
          count: sql<number>`count(*)::int`,
        })
        .from(resources)
        .groupBy(resources.categoryId),
      db
        .select()
        .from(resources)
        .where(whereClause)
        .orderBy(...orderExpr)
        .limit(safePageSize)
        .offset(offset),
    ])

    const countMap = new Map(
      catCountsRows.map((row) => [row.categoryId, row.count])
    )
    const mappedCategories: AdminResourceCategoryWithCount[] = categoryRows.map(
      (row) => ({
        ...mapCategoryRow(row),
        resourcesCount: countMap.get(row.id) ?? 0,
      })
    )
    const categoryMap = new Map(mappedCategories.map((cat) => [cat.id, cat]))

    const mappedResources: AdminResource[] = []
    for (const row of pageRows) {
      const category = categoryMap.get(row.categoryId)
      if (!category) continue
      mappedResources.push(mapResourceRow(row, category))
    }

    const statsRow = statsRows[0]
    return {
      items: mappedResources,
      categories: mappedCategories,
      pagination: buildPaginationMeta(
        safePage,
        safePageSize,
        filteredCountRows[0]?.count ?? 0
      ),
      stats: {
        total: statsRow?.total ?? 0,
        categoriesCount: mappedCategories.length,
        freeOrMit: statsRow?.freeOrMit ?? 0,
        featured: statsRow?.featured ?? 0,
      },
    }
  })

export const createResourceFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => resourceFormSchema.parse(data))
  .handler(async ({ data }): Promise<AdminResource> => {
    await requireAdminSessionFn()

    const [{ randomUUID }, { eq }, { db }, { resourceCategories, resources }] =
      await Promise.all([
        import("node:crypto"),
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [existingSlug] = await db
      .select({ id: resources.id })
      .from(resources)
      .where(eq(resources.slug, data.slug))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Slug "${data.slug}" is already in use.`)
    }

    const [catRow] = await db
      .select()
      .from(resourceCategories)
      .where(eq(resourceCategories.id, data.categoryId))
      .limit(1)

    if (!catRow) {
      throw new Error("Selected category does not exist.")
    }

    const [created] = await db
      .insert(resources)
      .values({
        id: `res-${randomUUID()}`,
        title: data.title,
        slug: data.slug,
        url: data.url,
        description: data.description || null,
        coverImage: data.coverImage,
        coverImageAlt: data.coverImageAlt || null,
        logo: data.logo || null,
        categoryId: data.categoryId,
        pricing: data.pricing,
        isFeatured: data.isFeatured,
        publishedAt: parsePublishedAt(data.publishedAt),
      })
      .returning()

    return mapResourceRow(created, mapCategoryRow(catRow))
  })

export const updateResourceFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => updateResourceSchema.parse(data))
  .handler(async ({ data }): Promise<AdminResource> => {
    await requireAdminSessionFn()

    const [{ and, eq, ne }, { db }, { resourceCategories, resources }] =
      await Promise.all([
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [existingSlug] = await db
      .select({ id: resources.id })
      .from(resources)
      .where(and(eq(resources.slug, data.slug), ne(resources.id, data.id)))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Slug "${data.slug}" is already in use.`)
    }

    const [catRow] = await db
      .select()
      .from(resourceCategories)
      .where(eq(resourceCategories.id, data.categoryId))
      .limit(1)

    if (!catRow) {
      throw new Error("Selected category does not exist.")
    }

    const [updated] = await db
      .update(resources)
      .set({
        title: data.title,
        slug: data.slug,
        url: data.url,
        description: data.description || null,
        coverImage: data.coverImage,
        coverImageAlt: data.coverImageAlt || null,
        logo: data.logo || null,
        categoryId: data.categoryId,
        pricing: data.pricing,
        isFeatured: data.isFeatured,
        publishedAt: parsePublishedAt(data.publishedAt),
        updatedAt: new Date(),
      })
      .where(eq(resources.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Resource not found.")
    }

    return mapResourceRow(updated, mapCategoryRow(catRow))
  })

export const toggleResourceFeaturedFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => toggleResourceFeaturedSchema.parse(data))
  .handler(async ({ data }): Promise<AdminResource> => {
    await requireAdminSessionFn()

    const [{ eq }, { db }, { resourceCategories, resources }] =
      await Promise.all([
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [existing] = await db
      .select()
      .from(resources)
      .where(eq(resources.id, data.id))
      .limit(1)

    if (!existing) {
      throw new Error("Resource not found.")
    }

    const [updated] = await db
      .update(resources)
      .set({
        isFeatured: !existing.isFeatured,
        updatedAt: new Date(),
      })
      .where(eq(resources.id, data.id))
      .returning()

    const [catRow] = await db
      .select()
      .from(resourceCategories)
      .where(eq(resourceCategories.id, updated.categoryId))
      .limit(1)

    if (!catRow) {
      throw new Error("Resource category not found.")
    }

    return mapResourceRow(updated, mapCategoryRow(catRow))
  })

export const bulkSetResourcesFeaturedFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => bulkSetResourcesFeaturedSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { resources }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db
      .update(resources)
      .set({
        isFeatured: data.isFeatured,
        updatedAt: new Date(),
      })
      .where(inArray(resources.id, data.ids))
  })

export const deleteResourcesFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteResourcesSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { resources }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db.delete(resources).where(inArray(resources.id, data.ids))
  })

export const createResourceCategoryFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => resourceCategoryFormSchema.parse(data))
  .handler(async ({ data }): Promise<AdminResourceCategory> => {
    await requireAdminSessionFn()

    const [{ randomUUID }, { eq }, { db }, { resourceCategories }] =
      await Promise.all([
        import("node:crypto"),
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const [existingSlug] = await db
      .select({ id: resourceCategories.id })
      .from(resourceCategories)
      .where(eq(resourceCategories.slug, data.slug))
      .limit(1)

    if (existingSlug) {
      throw new Error(`Category slug "${data.slug}" is already in use.`)
    }

    const [created] = await db
      .insert(resourceCategories)
      .values({
        id: `rcat-${randomUUID()}`,
        title: data.title,
        slug: data.slug,
        icon: data.icon || null,
        color: data.color || null,
        order: data.order,
      })
      .returning()

    return mapCategoryRow(created)
  })

export const updateResourceCategoryFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => updateResourceCategorySchema.parse(data))
  .handler(async ({ data }): Promise<AdminResourceCategory> => {
    await requireAdminSessionFn()

    const [{ and, eq, ne }, { db }, { resourceCategories }] = await Promise.all(
      [import("drizzle-orm"), import("@/db"), import("@/db/schema")]
    )

    const [existingSlug] = await db
      .select({ id: resourceCategories.id })
      .from(resourceCategories)
      .where(
        and(
          eq(resourceCategories.slug, data.slug),
          ne(resourceCategories.id, data.id)
        )
      )
      .limit(1)

    if (existingSlug) {
      throw new Error(`Category slug "${data.slug}" is already in use.`)
    }

    const [updated] = await db
      .update(resourceCategories)
      .set({
        title: data.title,
        slug: data.slug,
        icon: data.icon || null,
        color: data.color || null,
        order: data.order,
        updatedAt: new Date(),
      })
      .where(eq(resourceCategories.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Category not found.")
    }

    return mapCategoryRow(updated)
  })

export const deleteResourceCategoriesFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteResourceCategoriesSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { resourceCategories, resources }] =
      await Promise.all([
        import("drizzle-orm"),
        import("@/db"),
        import("@/db/schema"),
      ])

    const linkedResources = await db
      .select({ id: resources.id })
      .from(resources)
      .where(inArray(resources.categoryId, data.ids))
      .limit(1)

    if (linkedResources.length > 0) {
      throw new Error(
        "Cannot delete a category that still has resources. Reassign or delete those resources first."
      )
    }

    await db
      .delete(resourceCategories)
      .where(inArray(resourceCategories.id, data.ids))
  })

// ── Public Resources Server Function ────────────────────────────────────

export const getPublicResourcesCatalogFn = createServerFn({
  method: "GET",
}).handler(async (): Promise<ResourcesCatalogData> => {
  const catalog = await readResourcesCatalogFromDb()
  const usedCatIds = new Set(catalog.resources.map((r) => r.categoryId))

  return {
    resources: catalog.resources,
    categories: catalog.categories.filter((c) => usedCatIds.has(c.id)),
  }
})

export const publicResourcesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
  search: z.string().trim().max(80).default(""),
  category: z.string().trim().max(80).default("all"),
  pricing: z.enum(["all", "Free", "MIT", "Freemium", "Paid"]).default("all"),
  featured: z
    .union([z.boolean(), z.enum(["true", "false", "1", "0"])])
    .transform((v) => v === true || v === "true" || v === "1")
    .default(false),
})

export type PublicResourcesQueryInput = z.input<
  typeof publicResourcesQuerySchema
>

export interface PublicResourcesPageData {
  resources: AdminResource[]
  categories: AdminResourceCategoryWithCount[]
  totalResources: number
  pagination: PaginationMeta
}

export async function readPublicResourcesPageFromDb(
  rawInput?: PublicResourcesQueryInput
): Promise<PublicResourcesPageData> {
  const input = publicResourcesQuerySchema.parse(rawInput ?? {})

  const [
    { and, asc, desc, eq, ilike, inArray, or, sql },
    { db },
    { resourceCategories, resources },
  ] = await Promise.all([
    import("drizzle-orm"),
    import("@/db"),
    import("@/db/schema"),
  ])

  const conditions = []
  if (input.featured) {
    conditions.push(eq(resources.isFeatured, true))
  }
  if (input.category && input.category !== "all") {
    conditions.push(
      inArray(
        resources.categoryId,
        db
          .select({ id: resourceCategories.id })
          .from(resourceCategories)
          .where(eq(resourceCategories.slug, input.category))
      )
    )
  }
  if (input.pricing !== "all") {
    conditions.push(eq(resources.pricing, input.pricing))
  }

  const search = input.search.trim()
  if (search) {
    const pattern = `%${search.replace(/[%_\\]/g, "\\$&")}%`
    conditions.push(
      or(
        ilike(resources.title, pattern),
        ilike(resources.description, pattern),
        ilike(resources.url, pattern),
        inArray(
          resources.categoryId,
          db
            .select({ id: resourceCategories.id })
            .from(resourceCategories)
            .where(ilike(resourceCategories.title, pattern))
        )
      )
    )
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined
  const hasFilters = Boolean(whereClause)
  const optimisticOffset = (input.page - 1) * input.pageSize

  // Fetch counts, categories, and page rows in a single parallel round-trip
  const [
    filteredCountRows,
    totalRows,
    categoryRows,
    catCountsRows,
    prefetchedPageRows,
  ] = await Promise.all([
    hasFilters
      ? db
          .select({ count: sql<number>`count(*)::int` })
          .from(resources)
          .where(whereClause)
      : Promise.resolve(null),
    db.select({ count: sql<number>`count(*)::int` }).from(resources),
    db
      .select()
      .from(resourceCategories)
      .orderBy(
        asc(resourceCategories.order),
        asc(resourceCategories.createdAt)
      ),
    db
      .select({
        categoryId: resources.categoryId,
        count: sql<number>`count(*)::int`,
      })
      .from(resources)
      .groupBy(resources.categoryId),
    db
      .select()
      .from(resources)
      .where(whereClause)
      .orderBy(
        desc(resources.isFeatured),
        desc(resources.publishedAt),
        desc(resources.createdAt)
      )
      .limit(input.pageSize)
      .offset(optimisticOffset),
  ])

  const totalResources = totalRows[0]?.count ?? 0
  const filteredTotal = hasFilters
    ? (filteredCountRows?.[0]?.count ?? 0)
    : totalResources
  const pagination = buildPaginationMeta(
    input.page,
    input.pageSize,
    filteredTotal
  )
  const { safePageSize, offset } = computePaginationOffset(
    pagination.page,
    pagination.pageSize
  )

  const pageRows =
    filteredTotal === 0
      ? []
      : pagination.page === input.page
        ? prefetchedPageRows
        : await db
            .select()
            .from(resources)
            .where(whereClause)
            .orderBy(
              desc(resources.isFeatured),
              desc(resources.publishedAt),
              desc(resources.createdAt)
            )
            .limit(safePageSize)
            .offset(offset)

  const countMap = new Map(
    catCountsRows.map((row) => [row.categoryId, row.count])
  )
  const mappedCategories: AdminResourceCategoryWithCount[] = categoryRows
    .map((row) => ({
      ...mapCategoryRow(row),
      resourcesCount: countMap.get(row.id) ?? 0,
    }))
    .filter((cat) => cat.resourcesCount > 0)

  const allCategoryMap = new Map(
    categoryRows.map((row) => [row.id, mapCategoryRow(row)])
  )

  const mappedResources: AdminResource[] = []
  for (const row of pageRows) {
    const category = allCategoryMap.get(row.categoryId)
    if (!category) continue
    mappedResources.push(mapResourceRow(row, category))
  }

  return {
    resources: mappedResources,
    categories: mappedCategories,
    totalResources,
    pagination,
  }
}

export const getPublicResourcesPageFn = createServerFn({ method: "GET" })
  .validator((data: unknown) => publicResourcesQuerySchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<PublicResourcesPageData> => {
    return readPublicResourcesPageFromDb(data)
  })
