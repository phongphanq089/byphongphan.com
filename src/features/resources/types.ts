import type { PaginationMeta } from "@/shared/lib/pagination"

export type ResourcePricing = "Free" | "MIT" | "Freemium" | "Paid"

export interface PublicResourceCategory {
  id: string
  title: string
  slug: string
  icon: string | null
  color: string | null
  order: number
}

export interface PublicResourceCategoryWithCount extends PublicResourceCategory {
  resourcesCount: number
}

export interface PublicResource {
  id: string
  title: string
  slug: string
  url: string
  description: string | null
  coverImage: string
  coverImageAlt: string | null
  logo: string | null
  categoryId: string
  category: PublicResourceCategory
  pricing: ResourcePricing
  isFeatured: boolean
  publishedAt: string
}

export interface ResourcesSearchFilters {
  page: number
  q: string
  category: string
  pricing: "all" | ResourcePricing
  featured: boolean
}

export interface PublicResourcesPageData {
  resources: PublicResource[]
  categories: PublicResourceCategoryWithCount[]
  totalResources: number
  pagination: PaginationMeta
}
