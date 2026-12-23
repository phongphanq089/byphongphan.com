import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"

import { extractLexicalHeadings, formatBlogDate } from "../lib/blog-utils"
import type { BlogPostDetailData } from "../types"
import { BlogTocMobileTrigger, BlogTocNav } from "./blog-toc-nav"
import { LexicalContentRenderer } from "./lexical-content-renderer"

export interface BlogPostPageProps {
  data: BlogPostDetailData
}

export function BlogPostPage({ data }: BlogPostPageProps) {
  const { post, seriesPosts, relatedPosts } = data
  const [copiedUrl, setCopiedUrl] = useState(false)

  const headings = useMemo(
    () => extractLexicalHeadings(post.content),
    [post.content]
  )

  const currentSeriesIndex = useMemo(
    () => seriesPosts.findIndex((item) => item.slug === post.slug),
    [seriesPosts, post.slug]
  )

  const prevInSeries =
    currentSeriesIndex > 0 ? seriesPosts[currentSeriesIndex - 1] : null
  const nextInSeries =
    currentSeriesIndex >= 0 && currentSeriesIndex < seriesPosts.length - 1
      ? seriesPosts[currentSeriesIndex + 1]
      : null

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedUrl(true)
      setTimeout(() => setCopiedUrl(false), 2000)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <article className="w-full">
      {/* ── Band 1: Top Action Bar (sticky on < xl below SiteHeader) ── */}
      <div className="sticky top-12 z-20 flex items-center justify-between gap-3 border-b border-border bg-background/85 px-5 py-3 backdrop-blur-md xl:static xl:z-auto xl:bg-transparent xl:backdrop-blur-none">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ArrowLeftIcon className="size-3.5" weight="bold" />
          <span>Back to blog</span>
        </Link>

        <div className="flex items-center gap-2">
          <BlogTocMobileTrigger headings={headings} />
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label="Copy article link"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {copiedUrl ? (
              <>
                <CheckIcon className="size-3.5" weight="bold" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <CopyIcon className="size-3.5" />
                <span>Copy link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Band 2: Article Header ── */}
      <header className="space-y-4 border-b border-border px-5 py-7">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] text-muted-foreground tabular-nums">
          <time dateTime={post.publishedAt}>
            {formatBlogDate(post.publishedAt)}
          </time>
          <span aria-hidden="true">·</span>
          <span>{post.readTime} min read</span>
          {post.categories.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-foreground/85">
                {post.categories.map((c) => c.title).join(", ")}
              </span>
            </>
          )}
        </div>

        <h1 className="text-[clamp(1.75rem,4.5cqi,2.5rem)] leading-[1.12] font-semibold tracking-[-0.04em] text-foreground">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="max-w-[65ch] text-base leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        )}

        {post.coverImage && (
          <div className="pt-2">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-muted/20">
              <img
                src={post.coverImage}
                alt={post.coverImageAlt || post.title}
                className="size-full object-cover"
              />
            </div>
          </div>
        )}
      </header>

      {/* ── Band 3: Series Navigation ── */}
      {post.group && seriesPosts.length > 1 && (
        <section
          aria-label="Article series"
          className="border-b border-border bg-card/30 px-5 py-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <span className="font-mono text-[10.5px] tracking-wider text-muted-foreground uppercase">
                SERIES
              </span>
              <h2 className="text-sm font-semibold text-foreground">
                {post.group.title}
              </h2>
            </div>
            <span className="rounded border border-border px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground uppercase">
              {post.group.isCompleted ? "Completed" : "Ongoing"} ·{" "}
              {seriesPosts.length} parts
            </span>
          </div>

          <ol className="divide-y divide-border overflow-hidden rounded-md border border-border bg-background">
            {seriesPosts.map((item, idx) => {
              const isCurrent = item.slug === post.slug
              const partNumber = String(item.groupOrder ?? idx + 1).padStart(
                2,
                "0"
              )

              return (
                <li key={item.id}>
                  {isCurrent ? (
                    <div className="flex items-center justify-between gap-3 bg-muted/40 px-3.5 py-2.5 text-sm font-medium text-foreground">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {partNumber}
                        </span>
                        <span className="truncate">{item.title}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground uppercase">
                        Current
                      </span>
                    </div>
                  ) : (
                    <Link
                      to="/blog/$slug"
                      params={{ slug: item.slug }}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted/25 hover:text-foreground"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="font-mono text-[11px] tabular-nums">
                          {partNumber}
                        </span>
                        <span className="truncate">{item.title}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums">
                        {item.readTime}m
                      </span>
                    </Link>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {/* ── Band 4: Fixed Right-Side LineNav (xl+) & Collapsible TOC (< xl) ── */}
      <BlogTocNav headings={headings} />

      {/* ── Band 5: Article Body ── */}
      <div className="border-b border-border px-5 py-8">
        <div className="mx-auto max-w-[66ch]">
          <LexicalContentRenderer content={post.content} />
        </div>
      </div>

      {/* ── Band 6: Tags, Series Prev/Next & Related Articles ── */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-4">
          <span className="font-mono text-[11px] text-muted-foreground uppercase">
            Tags:
          </span>
          {post.tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex h-6 items-center rounded border border-border px-2 font-mono text-[11px] text-muted-foreground"
            >
              #{tag.title}
            </span>
          ))}
        </div>
      )}

      {(prevInSeries || nextInSeries) && (
        <nav
          aria-label="Series pagination"
          className="grid grid-cols-1 divide-y divide-border border-b border-border @[470px]:grid-cols-2 @[470px]:divide-x @[470px]:divide-y-0"
        >
          {prevInSeries ? (
            <Link
              to="/blog/$slug"
              params={{ slug: prevInSeries.slug }}
              className="group flex flex-col gap-1 p-5 transition-colors hover:bg-muted/30"
            >
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground uppercase">
                <ArrowLeftIcon className="size-3" />
                <span>Previous in series</span>
              </span>
              <span className="text-sm font-medium text-foreground underline-offset-4 group-hover:underline">
                {prevInSeries.title}
              </span>
            </Link>
          ) : (
            <div className="hidden @[470px]:block" />
          )}

          {nextInSeries ? (
            <Link
              to="/blog/$slug"
              params={{ slug: nextInSeries.slug }}
              className="group flex flex-col items-end gap-1 p-5 text-right transition-colors hover:bg-muted/30"
            >
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground uppercase">
                <span>Next in series</span>
                <ArrowRightIcon className="size-3" />
              </span>
              <span className="text-sm font-medium text-foreground underline-offset-4 group-hover:underline">
                {nextInSeries.title}
              </span>
            </Link>
          ) : (
            <div className="hidden @[470px]:block" />
          )}
        </nav>
      )}

      {relatedPosts.length > 0 && (
        <section aria-label="Related articles">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
              More articles
            </h2>
          </div>
          <div className="divide-y divide-border">
            {relatedPosts.map((item) => (
              <Link
                key={item.id}
                to="/blog/$slug"
                params={{ slug: item.slug }}
                className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
              >
                <div className="min-w-0 space-y-1">
                  <div className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {formatBlogDate(item.publishedAt)} · {item.readTime} min
                    read
                  </div>
                  <h3 className="truncate text-sm font-medium text-foreground underline-offset-4 group-hover:underline">
                    {item.title}
                  </h3>
                </div>
                <ArrowUpRightIcon
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  weight="bold"
                />
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
