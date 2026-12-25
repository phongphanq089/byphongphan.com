import { createFileRoute } from "@tanstack/react-router"

import {
  type PublicResourcesPageData,
  type ResourcePricing,
  ResourcesPage as ResourcesDirectoryPage,
  ResourcesPageSkeleton,
  type ResourcesSearchFilters,
} from "@/features/resources"
import { getPublicResourcesPageFn } from "@/server/resources"
import { createSeoMeta } from "@/shared/config"

const RESOURCES_STALE_TIME_MS = 5 * 60 * 1000

async function fetchPublicResourcesPage(deps: {
  page: number
  q: string
  category: string
  pricing: "all" | ResourcePricing
  featured: boolean
}): Promise<PublicResourcesPageData> {
  const query = {
    page: deps.page,
    pageSize: 12,
    search: deps.q,
    category: deps.category,
    pricing: deps.pricing,
    featured: deps.featured,
  }

  if (typeof window !== "undefined") {
    try {
      const params = new URLSearchParams({
        page: String(query.page),
        pageSize: String(query.pageSize),
      })
      if (query.search) params.set("q", query.search)
      if (query.category !== "all") params.set("category", query.category)
      if (query.pricing !== "all") params.set("pricing", query.pricing)
      if (query.featured) params.set("featured", "true")

      const res = await fetch(`/api/resources?${params.toString()}`)
      if (res.ok) {
        return (await res.json()) as PublicResourcesPageData
      }
    } catch {
      // Fallback to server function when API fetch is unavailable
    }
  }

  return getPublicResourcesPageFn({ data: query })
}

const VALID_PRICINGS = new Set<ResourcePricing>([
  "Free",
  "MIT",
  "Freemium",
  "Paid",
])

export interface ResourcesRouteSearch {
  page?: number
  q?: string
  category?: string
  pricing?: ResourcePricing
  featured?: boolean
}

export const Route = createFileRoute("/_site/resources/")({
  validateSearch: (search: Record<string, unknown>): ResourcesRouteSearch => {
    const rawPage = Number(search.page)
    const page =
      Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : undefined

    const rawQ = typeof search.q === "string" ? search.q.trim() : ""
    const q = rawQ.length > 0 ? rawQ : undefined

    const rawCat =
      typeof search.category === "string" ? search.category.trim() : ""
    const category = rawCat.length > 0 && rawCat !== "all" ? rawCat : undefined

    const rawPricing =
      typeof search.pricing === "string"
        ? (search.pricing as ResourcePricing)
        : undefined
    const pricing =
      rawPricing && VALID_PRICINGS.has(rawPricing) ? rawPricing : undefined

    const featured =
      search.featured === true ||
      search.featured === "true" ||
      search.featured === "1"
        ? true
        : undefined

    return {
      ...(page ? { page } : {}),
      ...(q ? { q } : {}),
      ...(category ? { category } : {}),
      ...(pricing ? { pricing } : {}),
      ...(featured ? { featured } : {}),
    }
  },
  loaderDeps: ({ search }) => ({
    page: search.page ?? 1,
    q: search.q ?? "",
    category: search.category ?? "all",
    pricing: search.pricing ?? ("all" as const),
    featured: search.featured ?? false,
  }),
  staleTime: RESOURCES_STALE_TIME_MS,
  pendingMs: 120,
  pendingMinMs: 200,
  pendingComponent: ResourcesPageSkeleton,
  loader: async ({ context, deps }) => {
    try {
      return await context.queryClient.ensureQueryData({
        queryKey: ["public-resources-page", deps],
        queryFn: () => fetchPublicResourcesPage(deps),
        staleTime: RESOURCES_STALE_TIME_MS,
      })
    } catch {
      return {
        resources: [],
        categories: [],
        totalResources: 0,
        pagination: {
          page: 1,
          pageSize: 12,
          total: 0,
          totalPages: 1,
        },
      }
    }
  },
  head: () => ({
    meta: createSeoMeta("resources"),
  }),
  component: ResourcesPage,
})

function ResourcesPage() {
  const data = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  const filters: ResourcesSearchFilters = {
    page: search.page ?? 1,
    q: search.q ?? "",
    category: search.category ?? "all",
    pricing: search.pricing ?? "all",
    featured: search.featured ?? false,
  }

  const handleFiltersChange = (patch: Partial<ResourcesSearchFilters>) => {
    const next: ResourcesSearchFilters = {
      ...filters,
      ...patch,
    }

    navigate({
      search: {
        ...(next.page > 1 ? { page: next.page } : {}),
        ...(next.q.trim() ? { q: next.q.trim() } : {}),
        ...(next.category !== "all" ? { category: next.category } : {}),
        ...(next.pricing !== "all" ? { pricing: next.pricing } : {}),
        ...(next.featured ? { featured: true } : {}),
      },
      replace: false,
    })
  }

  return (
    <ResourcesDirectoryPage
      data={data}
      filters={filters}
      onFiltersChange={handleFiltersChange}
    />
  )
}
