import {
  ArrowUpRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  MagnifyingGlassIcon,
  StarIcon,
  XIcon,
} from "@phosphor-icons/react"
import { useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/core/select"

import type {
  PublicResource,
  PublicResourcesPageData,
  ResourcePricing,
  ResourcesSearchFilters,
} from "../types"

export interface ResourcesPageProps {
  data: PublicResourcesPageData
  filters: ResourcesSearchFilters
  onFiltersChange: (patch: Partial<ResourcesSearchFilters>) => void
}

const PRICING_OPTIONS: readonly ("all" | ResourcePricing)[] = [
  "all",
  "Free",
  "MIT",
  "Freemium",
  "Paid",
]

function getDisplayDomain(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace(/^www\./, "")
  } catch {
    return url
  }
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

function ResourceCard({
  item,
  className,
}: {
  item: PublicResource
  className?: string
}) {
  const domain = getDisplayDomain(item.url)

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex flex-col justify-between gap-2.5 p-3 transition-colors hover:bg-muted/25 focus-visible:bg-muted/25 focus-visible:outline-none active:bg-muted/40 @[520px]:gap-4 @[520px]:p-5",
        className
      )}
    >
      <div className="space-y-2.5 @[520px]:space-y-3.5">
        {/* Cover Image */}
        <div className="aspect-[16/9] w-full overflow-hidden rounded-md border border-border bg-muted/20">
          <img
            src={item.coverImage}
            alt={item.coverImageAlt || item.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </div>

        {/* Title & Description */}
        <div className="space-y-1 @[520px]:space-y-1.5">
          <div className="flex items-start justify-between gap-1.5 @[520px]:gap-2">
            <div className="flex min-w-0 items-center gap-1.5 @[520px]:gap-2">
              {item.logo && (
                <img
                  src={item.logo}
                  alt=""
                  loading="lazy"
                  className="size-4 shrink-0 rounded-sm border border-border object-contain @[520px]:size-5"
                />
              )}
              <h2 className="truncate text-[13.5px] font-medium tracking-[-0.015em] text-foreground underline-offset-4 group-hover:underline @[520px]:text-[15px]">
                {item.title}
              </h2>
              {item.isFeatured && (
                <StarIcon
                  className="size-3 shrink-0 text-muted-foreground @[520px]:size-3.5"
                  weight="fill"
                  aria-label="Featured resource"
                />
              )}
            </div>

            <ArrowUpRightIcon
              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground @[520px]:size-4"
              weight="bold"
            />
          </div>

          {item.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground @[520px]:text-sm">
              {item.description}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Metadata */}
      <div className="flex items-center justify-between gap-1.5 border-t border-border/60 pt-2.5 font-mono text-[10.5px] text-muted-foreground @[520px]:gap-2 @[520px]:pt-3 @[520px]:text-[11px]">
        <span className="min-w-0 flex-1 truncate">{domain}</span>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="hidden @[480px]:inline">{item.category.title}</span>
          <span aria-hidden="true" className="hidden @[480px]:inline">
            ·
          </span>
          <span className="rounded border border-border px-1.5 py-0.5 text-[9.5px] text-foreground/85 uppercase @[520px]:text-[10px]">
            {item.pricing}
          </span>
        </div>
      </div>
    </a>
  )
}

const UNIFIED_CONTROL_CLASS =
  "h-10 rounded-md border border-border bg-background text-[13px] font-normal text-foreground shadow-none hover:border-foreground/30 hover:bg-background dark:border-border dark:bg-background dark:shadow-none dark:hover:border-foreground/30 dark:hover:bg-background @[520px]:h-9"

export function ResourcesPage({
  data,
  filters,
  onFiltersChange,
}: ResourcesPageProps) {
  const [searchInput, setSearchInput] = useState(filters.q)
  const [prevQuery, setPrevQuery] = useState(filters.q)
  if (filters.q !== prevQuery) {
    setPrevQuery(filters.q)
    setSearchInput(filters.q)
  }

  const directoryRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === filters.q) return

    const timer = setTimeout(() => {
      onFiltersChange({ q: trimmed, page: 1 })
    }, 300)

    return () => clearTimeout(timer)
  }, [searchInput, filters.q, onFiltersChange])

  const selectedCategoryObj = useMemo(
    () => data.categories.find((c) => c.slug === filters.category) ?? null,
    [data.categories, filters.category]
  )

  const hasActiveFilters =
    filters.q.length > 0 ||
    filters.category !== "all" ||
    filters.pricing !== "all" ||
    filters.featured

  const {
    page: currentPage,
    pageSize,
    total: filteredTotal,
    totalPages,
  } = data.pagination

  const rangeStart = filteredTotal === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const rangeEnd = Math.min(currentPage * pageSize, filteredTotal)

  const resetFilters = () => {
    setSearchInput("")
    onFiltersChange({
      page: 1,
      q: "",
      category: "all",
      pricing: "all",
      featured: false,
    })
  }

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage))
    onFiltersChange({ page: clamped })
    directoryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const pageNumbers = useMemo(
    () => getPageNumbers(currentPage, totalPages),
    [currentPage, totalPages]
  )

  return (
    <div className="w-full">
      {/* ── Band 1: Header ── */}
      <header className="space-y-3 border-b border-border px-4 py-5 @[520px]:px-5 @[520px]:py-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-muted-foreground uppercase">
            INDEX · DIRECTORY
          </span>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {data.totalResources}{" "}
            {data.totalResources === 1 ? "resource" : "resources"} ·{" "}
            {data.categories.length}{" "}
            {data.categories.length === 1 ? "category" : "categories"}
          </span>
        </div>
        <h1 className="home-section-title text-foreground">Resources</h1>
        <p className="home-section-desc max-w-[60ch]">
          Curated developer tools, libraries, references, and design systems
          used in daily engineering work.
        </p>
      </header>

      {/* ── Band 2: Unified Filter Toolbar ── */}
      {data.totalResources > 0 && (
        <section
          aria-label="Filter resources"
          className="space-y-2.5 border-b border-border px-4 py-3.5 @[520px]:px-5"
        >
          <div className="flex flex-col gap-2.5 @[640px]:flex-row @[640px]:items-center">
            {/* Search Input */}
            <div className="relative flex min-w-0 flex-1 items-center">
              <MagnifyingGlassIcon className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search tools, libraries, or domains..."
                aria-label="Search resources"
                className="h-10 w-full rounded-md border border-border bg-background pr-9 pl-9 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none @[520px]:h-9 @[520px]:text-[13px]"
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
                  className="absolute right-2.5 inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
                >
                  <XIcon className="size-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 @[640px]:flex @[640px]:shrink-0">
              {/* Category Select */}
              {data.categories.length > 0 && (
                <Select
                  value={filters.category}
                  onValueChange={(value) =>
                    onFiltersChange({ category: value ?? "all", page: 1 })
                  }
                >
                  <SelectTrigger
                    aria-label="Filter by category"
                    className={cn(
                      UNIFIED_CONTROL_CLASS,
                      "w-full min-w-0 @[640px]:w-auto @[640px]:min-w-[155px]"
                    )}
                  >
                    <SelectValue>
                      {selectedCategoryObj
                        ? selectedCategoryObj.title
                        : "All categories"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent align="start">
                    <SelectItem value="all" className="text-[13px]">
                      <span className="flex w-full items-center justify-between gap-3">
                        <span>All categories</span>
                        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {data.totalResources}
                        </span>
                      </span>
                    </SelectItem>
                    {data.categories.map((cat) => (
                      <SelectItem
                        key={cat.id}
                        value={cat.slug}
                        className="text-[13px]"
                      >
                        <span className="flex w-full items-center justify-between gap-3">
                          <span>{cat.title}</span>
                          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {cat.resourcesCount}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {/* Pricing Select */}
              <Select
                value={filters.pricing}
                onValueChange={(value) =>
                  onFiltersChange({
                    pricing: (value as "all" | ResourcePricing) ?? "all",
                    page: 1,
                  })
                }
              >
                <SelectTrigger
                  aria-label="Filter by pricing"
                  className={cn(
                    UNIFIED_CONTROL_CLASS,
                    "w-full min-w-0 @[640px]:w-auto @[640px]:min-w-[126px]"
                  )}
                >
                  <SelectValue>
                    {filters.pricing === "all"
                      ? "All pricing"
                      : filters.pricing}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent align="end">
                  {PRICING_OPTIONS.map((pricing) => (
                    <SelectItem
                      key={pricing}
                      value={pricing}
                      className="text-[13px]"
                    >
                      {pricing === "all" ? "All pricing" : pricing}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Featured Toggle */}
              <button
                type="button"
                aria-pressed={filters.featured}
                aria-label="Filter featured resources"
                title="Featured"
                onClick={() =>
                  onFiltersChange({ featured: !filters.featured, page: 1 })
                }
                className={cn(
                  "inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md border px-3 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none @[520px]:h-9",
                  filters.featured
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                <StarIcon
                  className="size-3.5 shrink-0"
                  weight={filters.featured ? "fill" : "regular"}
                />
                <span className="hidden @[420px]:inline">Featured</span>
              </button>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between gap-2 pt-0.5 font-mono text-[11px] text-muted-foreground">
              <span className="tabular-nums">
                Showing {filteredTotal} of {data.totalResources} resources
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* ── Band 3: Directory Grid + Pagination ── */}
      {data.totalResources === 0 ? (
        <div className="px-5 py-16 text-center">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            No resources curated yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Curated tools, libraries, and bookmarks will appear here once added.
          </p>
        </div>
      ) : data.resources.length === 0 ? (
        <div className="px-5 py-14 text-center">
          <p className="text-sm font-medium text-foreground">
            No matching resources found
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
        <section
          ref={directoryRef}
          aria-label="Resource directory"
          className="scroll-mt-14"
        >
          <div className="grid grid-cols-2">
            {data.resources.map((item, idx) => {
              const isLastRow =
                idx >=
                data.resources.length -
                  (data.resources.length % 2 === 0 ? 2 : 1)
              return (
                <ResourceCard
                  key={item.id}
                  item={item}
                  className={cn(
                    "border-b border-border",
                    isLastRow && "border-b-0",
                    idx % 2 === 0 && "border-r border-border"
                  )}
                />
              )
            })}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Resources pagination"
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
        </section>
      )}
    </div>
  )
}
