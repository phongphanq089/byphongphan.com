import { createFileRoute } from "@tanstack/react-router"

import {
  BlogIndexPage,
  BlogIndexSkeleton,
  type BlogSearchFilters,
  type PublicBlogPageData,
} from "@/features/blog"
import { getPublicBlogPageFn } from "@/server/posts"
import { createSeoMeta, pagesSeoConfig, siteConfig } from "@/shared/config"

const BLOG_STALE_TIME_MS = 5 * 60 * 1000

async function fetchPublicBlogPage(deps: {
  page: number
  q: string
  category: string
  series: string
}): Promise<PublicBlogPageData> {
  const query = {
    page: deps.page,
    pageSize: 10,
    search: deps.q,
    category: deps.category,
    series: deps.series,
  }

  if (typeof window !== "undefined") {
    try {
      const params = new URLSearchParams({
        page: String(query.page),
        pageSize: String(query.pageSize),
      })
      if (query.search) params.set("q", query.search)
      if (query.category !== "all") params.set("category", query.category)
      if (query.series !== "all") params.set("series", query.series)

      const res = await fetch(`/api/posts?${params.toString()}`)
      if (res.ok) {
        return (await res.json()) as PublicBlogPageData
      }
    } catch {
      // Fallback to server function when API fetch is unavailable
    }
  }

  return getPublicBlogPageFn({ data: query })
}

export interface BlogRouteSearch {
  page?: number
  q?: string
  category?: string
  series?: string
}

export const Route = createFileRoute("/_site/blog/")({
  validateSearch: (search: Record<string, unknown>): BlogRouteSearch => {
    const rawPage = Number(search.page)
    const page =
      Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : undefined

    const rawQ = typeof search.q === "string" ? search.q.trim() : ""
    const q = rawQ.length > 0 ? rawQ : undefined

    const rawCategory =
      typeof search.category === "string" ? search.category.trim() : ""
    const category =
      rawCategory.length > 0 && rawCategory !== "all" ? rawCategory : undefined

    const rawSeries =
      typeof search.series === "string" ? search.series.trim() : ""
    const series =
      rawSeries.length > 0 && rawSeries !== "all" ? rawSeries : undefined

    return {
      ...(page ? { page } : {}),
      ...(q ? { q } : {}),
      ...(category ? { category } : {}),
      ...(series ? { series } : {}),
    }
  },
  loaderDeps: ({ search }) => ({
    page: search.page ?? 1,
    q: search.q ?? "",
    category: search.category ?? "all",
    series: search.series ?? "all",
  }),
  staleTime: BLOG_STALE_TIME_MS,
  pendingMs: 120,
  pendingMinMs: 200,
  pendingComponent: BlogIndexSkeleton,
  loader: async ({ context, deps }) => {
    try {
      return await context.queryClient.ensureQueryData({
        queryKey: ["public-blog-page", deps],
        queryFn: () => fetchPublicBlogPage(deps),
        staleTime: BLOG_STALE_TIME_MS,
      })
    } catch {
      return {
        posts: [],
        featuredPost: null,
        categories: [],
        groups: [],
        totalPosts: 0,
        pagination: {
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 1,
        },
      }
    }
  },
  head: () => ({
    meta: createSeoMeta({
      title: pagesSeoConfig.blog.title,
      description: pagesSeoConfig.blog.description,
      url: `${siteConfig.url}/blog`,
    }),
  }),
  component: BlogPage,
})

function BlogPage() {
  const data = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  const filters: BlogSearchFilters = {
    page: search.page ?? 1,
    q: search.q ?? "",
    category: search.category ?? "all",
    series: search.series ?? "all",
  }

  const handleFiltersChange = (patch: Partial<BlogSearchFilters>) => {
    const next: BlogSearchFilters = {
      ...filters,
      ...patch,
    }

    navigate({
      search: {
        ...(next.page > 1 ? { page: next.page } : {}),
        ...(next.q.trim() ? { q: next.q.trim() } : {}),
        ...(next.category !== "all" ? { category: next.category } : {}),
        ...(next.series !== "all" ? { series: next.series } : {}),
      },
      replace: false,
    })
  }

  return (
    <BlogIndexPage
      data={data}
      filters={filters}
      onFiltersChange={handleFiltersChange}
    />
  )
}
