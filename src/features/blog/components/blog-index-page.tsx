import {
  ArrowUpRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  MagnifyingGlassIcon,
  XIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"

import { formatBlogDate } from "../lib/blog-utils"
import type {
  BlogPostSummary,
  BlogSearchFilters,
  PublicBlogPageData,
} from "../types"

export interface BlogIndexPageProps {
  data: PublicBlogPageData
  filters: BlogSearchFilters
  onFiltersChange: (patch: Partial<BlogSearchFilters>) => void
}

function getPageNumbers(
  current: number,
  total: number
): (number | "ellipsis")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: (number | "ellipsis")[] = [1]

  if (current > 3) {
    pages.push("ellipsis")
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  for (let p = start; p <= end; p++) {
    pages.push(p)
  }

  if (current < total - 2) {
    pages.push("ellipsis")
  }

  pages.push(total)
  return pages
}

function ArticleRow({ post }: { post: BlogPostSummary }) {
  const primaryCategory = post.categories[0]

  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group flex items-start justify-between gap-4 px-5 py-5 transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:outline-none"
    >
      <div className="min-w-0 flex-1 space-y-2">
        {/* Mono Metadata */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground tabular-nums">
          <time dateTime={post.publishedAt}>
            {formatBlogDate(post.publishedAt)}
          </time>
          <span aria-hidden="true">·</span>
          <span>{post.readTime} min read</span>
          {primaryCategory && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-foreground/80">
                {primaryCategory.title}
              </span>
            </>
          )}
          {post.group && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center rounded border border-border px-1.5 py-0.5 text-[10px] tracking-wide uppercase">
                {post.group.title}
                {post.groupOrder !== null ? ` #${post.groupOrder}` : ""}
              </span>
            </>
          )}
        </div>

        {/* Title */}
        <h2 className="text-base font-medium tracking-[-0.02em] text-foreground underline-offset-4 group-hover:underline @[540px]:text-lg">
          {post.title}
        </h2>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="line-clamp-2 max-w-[65ch] text-sm leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3 pt-1">
        {post.coverImage && (
          <div className="hidden h-16 w-24 overflow-hidden rounded-md border border-border bg-muted/20 @[540px]:block">
            <img
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              loading="lazy"
              className="size-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </div>
        )}
        <ArrowUpRightIcon
          className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
          weight="bold"
        />
      </div>
    </Link>
  )
}

export function BlogIndexPage({
  data,
  filters,
  onFiltersChange,
}: BlogIndexPageProps) {
  const [searchInput, setSearchInput] = useState(filters.q)
  const [prevQuery, setPrevQuery] = useState(filters.q)
  if (filters.q !== prevQuery) {
    setPrevQuery(filters.q)
    setSearchInput(filters.q)
  }

  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === filters.q) return

    const timer = setTimeout(() => {
      onFiltersChange({ q: trimmed, page: 1 })
    }, 300)

    return () => clearTimeout(timer)
  }, [searchInput, filters.q, onFiltersChange])

  const {
    page: currentPage,
    pageSize,
    total: filteredTotal,
    totalPages,
  } = data.pagination

  const rangeStart = filteredTotal === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const rangeEnd = Math.min(currentPage * pageSize, filteredTotal)

  const pageNumbers = useMemo(
    () => getPageNumbers(currentPage, totalPages),
    [currentPage, totalPages]
  )

  const resetFilters = () => {
    setSearchInput("")
    onFiltersChange({
      page: 1,
      q: "",
      category: "all",
      series: "all",
    })
  }

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage))
    onFiltersChange({ page: clamped })
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const featuredPost = data.featuredPost

  return (
    <div className="w-full">
      {/* ── Band 1: Header ── */}
      <header className="space-y-3 border-b border-border px-5 py-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-muted-foreground uppercase">
            INDEX · WRITING
          </span>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {data.totalPosts} {data.totalPosts === 1 ? "article" : "articles"}
          </span>
        </div>
        <h1 className="home-section-title text-foreground">Blog</h1>
        <p className="home-section-desc max-w-[60ch]">
          Engineering notes on frontend architecture, interactive UI craft,
          shaders, and design systems.
        </p>
      </header>

      {/* ── Band 2: Search & Filter Bar ── */}
      {data.totalPosts > 0 && (
        <section
          aria-label="Filter articles"
          className="space-y-3 border-b border-border px-5 py-4"
        >
          {/* Search Input */}
          <div className="relative flex items-center">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title, topic, or tag..."
              aria-label="Search articles"
              className="h-10 w-full rounded-md border border-border bg-background pr-9 pl-9 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none @[520px]:h-9 @[520px]:text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("")
                  if (filters.q) {
                    onFiltersChange({ q: "", page: 1 })
                  }
                }}
                aria-label="Clear search"
                className="absolute right-2.5 inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
              >
                <XIcon className="size-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Chips */}
          {data.categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onFiltersChange({ category: "all", page: 1 })}
                className={cn(
                  "inline-flex h-7 items-center rounded-md border px-2.5 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  filters.category === "all"
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                All
              </button>
              {data.categories.map((cat) => {
                const active = filters.category === cat.slug
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      onFiltersChange({
                        category: active ? "all" : cat.slug,
                        page: 1,
                      })
                    }
                    className={cn(
                      "inline-flex h-7 items-center rounded-md border px-2.5 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {cat.title}
                  </button>
                )
              })}
            </div>
          )}

          {/* Series Filter Chips */}
          {data.groups.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="mr-1 font-mono text-[10.5px] tracking-wider text-muted-foreground uppercase">
                Series:
              </span>
              <button
                type="button"
                onClick={() => onFiltersChange({ series: "all", page: 1 })}
                className={cn(
                  "inline-flex h-6 items-center rounded border px-2 font-mono text-[10.5px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  filters.series === "all"
                    ? "border-foreground/50 bg-muted text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                All
              </button>
              {data.groups.map((grp) => {
                const active = filters.series === grp.slug
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() =>
                      onFiltersChange({
                        series: active ? "all" : grp.slug,
                        page: 1,
                      })
                    }
                    className={cn(
                      "inline-flex h-6 items-center rounded border px-2 font-mono text-[10.5px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active
                        ? "border-foreground/50 bg-muted text-foreground"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {grp.title}
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* ── Band 3: Featured Article ── */}
      {featuredPost && (
        <section
          aria-label="Featured article"
          className="border-b border-border"
        >
          <Link
            to="/blog/$slug"
            params={{ slug: featuredPost.slug }}
            className={cn(
              "group block p-5 transition-colors hover:bg-muted/25 focus-visible:bg-muted/25 focus-visible:outline-none",
              featuredPost.coverImage &&
                "grid grid-cols-1 gap-5 @[540px]:grid-cols-12 @[540px]:items-center"
            )}
          >
            {featuredPost.coverImage && (
              <div className="overflow-hidden rounded-lg border border-border bg-muted/20 @[540px]:col-span-5">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={featuredPost.coverImage}
                    alt={featuredPost.coverImageAlt || featuredPost.title}
                    className="size-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </div>
              </div>
            )}

            <div
              className={cn(
                "space-y-3",
                featuredPost.coverImage ? "@[540px]:col-span-7" : "max-w-[65ch]"
              )}
            >
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                <span className="inline-flex h-5 items-center rounded border border-border bg-muted/50 px-1.5 text-[10px] font-medium tracking-wider text-foreground uppercase">
                  FEATURED
                </span>
                <time dateTime={featuredPost.publishedAt}>
                  {formatBlogDate(featuredPost.publishedAt)}
                </time>
                <span aria-hidden="true">·</span>
                <span>{featuredPost.readTime} min read</span>
              </div>

              <h2 className="home-card-title text-foreground underline-offset-4 group-hover:underline">
                {featuredPost.title}
              </h2>

              {featuredPost.excerpt && (
                <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {featuredPost.excerpt}
                </p>
              )}

              <div className="inline-flex items-center gap-1.5 pt-1 font-mono text-xs font-medium text-foreground">
                <span>Read article</span>
                <ArrowUpRightIcon
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  weight="bold"
                />
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* ── Band 4: Article List + Pagination ── */}
      {data.totalPosts === 0 ? (
        <div className="px-5 py-16 text-center">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            No articles published yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Engineering notes and deep dives will appear here once published.
          </p>
        </div>
      ) : data.posts.length === 0 && !featuredPost ? (
        <div className="px-5 py-14 text-center">
          <p className="text-sm font-medium text-foreground">
            No matching articles found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try adjusting your search query or selected filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex h-8 items-center rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div ref={listRef} className="scroll-mt-14">
          <div className="divide-y divide-border">
            {data.posts.map((post) => (
              <ArticleRow key={post.id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Blog pagination"
              className="border-t border-border px-4 py-3.5 @[520px]:px-5"
            >
              {/* Mobile Pagination (< 520px) */}
              <div className="flex items-center justify-between gap-2 @[520px]:hidden">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  aria-label="Previous page"
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-background px-3.5 font-mono text-xs text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:bg-muted/50 disabled:pointer-events-none disabled:opacity-40"
                >
                  <CaretLeftIcon className="size-3.5" />
                  <span>Prev</span>
                </button>

                <div className="text-center font-mono text-xs tabular-nums">
                  <span className="font-medium text-foreground">
                    Page {currentPage} / {totalPages}
                  </span>
                  <span className="block text-[10.5px] text-muted-foreground">
                    {rangeStart}–{rangeEnd} of {filteredTotal}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  aria-label="Next page"
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-background px-3.5 font-mono text-xs text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:bg-muted/50 disabled:pointer-events-none disabled:opacity-40"
                >
                  <span>Next</span>
                  <CaretRightIcon className="size-3.5" />
                </button>
              </div>

              {/* Desktop Pagination (>= 520px) */}
              <div className="hidden items-center justify-between gap-3 @[520px]:flex">
                <p className="font-mono text-xs text-muted-foreground tabular-nums">
                  Showing {rangeStart}–{rangeEnd} of {filteredTotal}
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    aria-label="Previous page"
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 font-mono text-xs text-foreground transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
                  >
                    <CaretLeftIcon className="size-3.5" />
                    <span>Prev</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {pageNumbers.map((entry, idx) =>
                      entry === "ellipsis" ? (
                        <span
                          key={`ellipsis-${idx}`}
                          aria-hidden="true"
                          className="inline-flex size-8 items-center justify-center font-mono text-xs text-muted-foreground"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={entry}
                          type="button"
                          onClick={() => goToPage(entry)}
                          aria-label={`Page ${entry}`}
                          aria-current={
                            entry === currentPage ? "page" : undefined
                          }
                          className={cn(
                            "inline-flex size-8 items-center justify-center rounded-md border font-mono text-xs tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                            entry === currentPage
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-background text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {entry}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    aria-label="Next page"
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 font-mono text-xs text-foreground transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
                  >
                    <span>Next</span>
                    <CaretRightIcon className="size-3.5" />
                  </button>
                </div>
              </div>
            </nav>
          )}
        </div>
      )}
    </div>
  )
}
