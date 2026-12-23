import type { PaginationMeta } from "@/shared/lib/pagination"

export interface BlogCategory {
  id: string
  title: string
  slug: string
  description?: string | null
  color?: string | null
}

export interface BlogTag {
  id: string
  title: string
  slug: string
  description?: string | null
}

export interface BlogSeries {
  id: string
  title: string
  slug: string
  description?: string | null
  coverImage?: string | null
  isCompleted: boolean
}

export interface BlogPostSummary {
  id: string
  title: string
  slug: string
  excerpt: string | null
  coverImage: string | null
  coverImageAlt: string | null
  groupId: string | null
  groupOrder: number | null
  group: BlogSeries | null
  publishedAt: string
  readTime: number
  isFeatured: boolean
  categories: BlogCategory[]
  tags: BlogTag[]
}

export interface BlogPost extends BlogPostSummary {
  content: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export interface BlogSeriesNavItem {
  id: string
  title: string
  slug: string
  groupOrder: number | null
  readTime: number
  publishedAt: string
}

export interface BlogCatalogData {
  posts: BlogPostSummary[]
  categories: BlogCategory[]
  tags: BlogTag[]
  groups: BlogSeries[]
}

export interface BlogSearchFilters {
  page: number
  q: string
  category: string
  series: string
}

export interface PublicBlogPageData {
  posts: BlogPostSummary[]
  featuredPost: BlogPostSummary | null
  categories: BlogCategory[]
  groups: BlogSeries[]
  totalPosts: number
  pagination: PaginationMeta
}

export interface BlogPostDetailData {
  post: BlogPost
  seriesPosts: BlogSeriesNavItem[]
  relatedPosts: BlogPostSummary[]
}

export interface BlogTocHeading {
  id: string
  text: string
  level: 2 | 3
}
