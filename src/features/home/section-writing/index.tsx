import { ArrowUpRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { useState } from "react"

import { formatBlogDate } from "@/features/blog"
import { siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"

export interface WritingPreviewPost {
  id: string
  title: string
  slug: string
  publishedAt: string
  readTime: number
}

export interface SectionWritingProps {
  className?: string
  recentPosts?: WritingPreviewPost[]
  postsCount?: number
  resourcesCount?: number
}

interface PublicApiEndpoint {
  href: string
  label: string
  description: string
}

const PUBLIC_API_ENDPOINTS: readonly PublicApiEndpoint[] = [
  {
    href: "/api/posts?page=1&pageSize=10",
    label: "/api/posts?page=1&pageSize=10",
    description: "Paginated published articles",
  },
  {
    href: "/api/resources?page=1&pageSize=12",
    label: "/api/resources?page=1&pageSize=12",
    description: "Paginated curated resources",
  },
  {
    href: "/api/categories",
    label: "/api/categories",
    description: "Blog categories & tags",
  },
  {
    href: "/api/profile",
    label: "/api/profile",
    description: "Public developer profile",
  },
]

export function SectionWriting({
  className,
  recentPosts = [],
  postsCount = 0,
  resourcesCount = 0,
}: SectionWritingProps) {
  const [copiedHref, setCopiedHref] = useState<string | null>(null)

  const handleCopyCurl = async (href: string) => {
    const baseUrl =
      typeof window !== "undefined" ? window.location.origin : siteConfig.url
    const command = `curl -s "${baseUrl}${href}"`

    try {
      await navigator.clipboard.writeText(command)
      setCopiedHref(href)
      setTimeout(() => {
        setCopiedHref((prev) => (prev === href ? null : prev))
      }, 1800)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section
      id="writing"
      className={cn("relative border-b border-border", className)}
    >
      {/* Band 1: Section Header (flush to container edges) */}
      <div className="space-y-2 border-b border-border px-5 py-5">
        <h2 className="home-section-title text-foreground">
          Writing &amp; resources
        </h2>
        <p className="home-section-desc max-w-xl">
          Notes on frontend craft, shaders, and hand-picked libraries.
        </p>
      </div>

      {/* Band 2: Recent Articles (when published posts exist) */}
      {recentPosts.length > 0 && (
        <div className="divide-y divide-border border-b border-border">
          {recentPosts.map((post) => (
            <Link
              key={post.id}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/25"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {formatBlogDate(post.publishedAt)} · {post.readTime} min read
                </div>
                <p className="truncate text-[15px] font-medium text-foreground underline-offset-4 group-hover:underline">
                  {post.title}
                </p>
              </div>
              <ArrowUpRightIcon
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                weight="bold"
              />
            </Link>
          ))}
        </div>
      )}

      {/* Band 3: Flush 2-Column Destination Links */}
      <div className="grid grid-cols-1 divide-y divide-border @[470px]:grid-cols-2 @[470px]:divide-x @[470px]:divide-y-0">
        <Link
          to="/blog"
          className="group flex items-center justify-between gap-3 p-5 transition-colors hover:bg-muted/25"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                01 · BLOG
              </span>
              {postsCount > 0 && (
                <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                  ({postsCount})
                </span>
              )}
            </div>
            <p className="text-[15px] font-medium text-foreground underline-offset-4 group-hover:underline">
              Engineering Notes &amp; Articles
            </p>
          </div>
          <ArrowUpRightIcon
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
            weight="bold"
          />
        </Link>

        <Link
          to="/resources"
          className="group flex items-center justify-between gap-3 p-5 transition-colors hover:bg-muted/25"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                02 · RESOURCES
              </span>
              {resourcesCount > 0 && (
                <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                  ({resourcesCount})
                </span>
              )}
            </div>
            <p className="text-[15px] font-medium text-foreground underline-offset-4 group-hover:underline">
              Curated Developer Library
            </p>
          </div>
          <ArrowUpRightIcon
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
            weight="bold"
          />
        </Link>
      </div>

      {/* Band 4: Public JSON API Strip */}
      <div className="flex items-center justify-between gap-2 border-t border-border bg-card/30 px-5 py-2.5">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          PUBLIC JSON API
        </span>
        <span className="font-mono text-[10.5px] tracking-[0.14em] text-muted-foreground uppercase">
          REST · READ-ONLY
        </span>
      </div>

      <div className="divide-y divide-border border-t border-border">
        {PUBLIC_API_ENDPOINTS.map((endpoint) => {
          const isCopied = copiedHref === endpoint.href
          return (
            <div
              key={endpoint.href}
              className="flex flex-col gap-2.5 px-5 py-3 @[540px]:flex-row @[540px]:items-center @[540px]:justify-between"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="inline-flex h-5 shrink-0 items-center rounded border border-border bg-muted/40 px-1.5 font-mono text-[10px] font-semibold tracking-wider text-foreground uppercase">
                  GET
                </span>
                <code className="truncate font-mono text-xs text-foreground">
                  {endpoint.label}
                </code>
                <span className="text-xs text-muted-foreground">
                  — {endpoint.description}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopyCurl(endpoint.href)}
                  aria-label={`Copy curl command for ${endpoint.label}`}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {isCopied ? (
                    <>
                      <CheckIcon className="size-3" weight="bold" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <CopyIcon className="size-3" />
                      <span>Copy curl</span>
                    </>
                  )}
                </button>

                <a
                  href={endpoint.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open JSON for ${endpoint.label}`}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-background px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span>JSON</span>
                  <ArrowUpRightIcon className="size-3" weight="bold" />
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default SectionWriting
