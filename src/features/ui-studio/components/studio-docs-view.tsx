import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  ArrowUpIcon,
  BookOpenIcon,
  CaretRightIcon,
  CodeIcon,
  HouseIcon,
} from "@phosphor-icons/react"
import { Link, useNavigate, useParams } from "@tanstack/react-router"
import { play } from "cuelume"
import { useEffect, useMemo, useRef, useState } from "react"

import { useDomToc } from "@/shared/hooks/use-dom-toc"
import {
  Badge,
  BadgeDot,
  Button,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core"
import { CodeBlockCommand } from "@/shared/ui/core/code-block"
import {
  scrollToHeading,
  type TOCItemType,
  TOCMinimap,
  useActiveHeading,
} from "@/shared/ui/system/toc-minimap"

import {
  getStudioMdxData,
  studioMdxComponents,
} from "../model/studio-mdx.adapter"
import type { StudioItem } from "../model/types"
import {
  getStudioAdjacentItems,
  getStudioItemHref,
  getStudioSegmentLabel,
} from "../model/unified-registry.adapter"
import { useStudioStore } from "../store/studio-store"
import { DocActionsDropdown } from "./doc-actions-dropdown"

interface StudioDocsViewProps {
  item: StudioItem
  onScrollToStage?: () => void
}

/**
 * Full-width editorial documentation section rendered below the Stage Island.
 * Uses `ArchitecturalSpine` with MDX content on the center track and
 * `TOCMinimap` on the right sticky rail.
 */
export function StudioDocsView({ item, onScrollToStage }: StudioDocsViewProps) {
  const rawParams = useParams({ strict: false }) as {
    collection?: string
  }
  const segment =
    typeof rawParams.collection === "string" ? rawParams.collection : null
  const setCodeOpen = useStudioStore((state) => state.setCodeOpen)
  const navigate = useNavigate()
  const contentRef = useRef<HTMLDivElement>(null)
  const docsSectionRef = useRef<HTMLElement>(null)
  const [docsInView, setDocsInView] = useState(false)

  useEffect(() => {
    const el = docsSectionRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setDocsInView(entry?.isIntersecting ?? false)
      },
      { rootMargin: "-35% 0px -15% 0px", threshold: 0 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [item.slug])

  const mdxData = useMemo(() => getStudioMdxData(item.slug), [item.slug])
  const { prev, next } = useMemo(() => getStudioAdjacentItems(item), [item])

  const headings = useDomToc(contentRef, item.slug)
  const tocItems = useMemo<TOCItemType[]>(
    () =>
      headings.map((h) => ({
        title: h.text,
        url: `#${h.id}`,
        depth: h.level,
      })),
    [headings]
  )
  const headingIds = useMemo(() => headings.map((h) => h.id), [headings])
  const activeHeading = useActiveHeading(headingIds)

  const frontmatter = mdxData?.frontmatter
  const title = frontmatter?.title ?? item.title
  const description = frontmatter?.description ?? item.description
  const links = frontmatter?.links
  const customBadge = frontmatter?.badge

  const goTo = (target: StudioItem) => {
    void navigate({ href: getStudioItemHref(target) })
  }

  const goPrev = () => {
    if (!prev) return
    play("attention", { direction: "back", emphasis: "subtle" })
    goTo(prev)
  }

  const goNext = () => {
    if (!next) return
    play("attention", { direction: "forward", emphasis: "subtle" })
    goTo(next)
  }

  return (
    <section
      ref={docsSectionRef}
      id="studio-docs"
      aria-label={`${title} documentation`}
      className="relative w-full border-t border-border/60"
    >
      {/* Compact floating TOC minimap on small/medium screens, visible only while reading docs */}
      {tocItems.length > 0 ? (
        <div
          aria-hidden={!docsInView}
          className={`fixed top-1/2 right-0 z-30 -translate-y-1/2 transition-all duration-200 lg:hidden ${
            docsInView
              ? "pointer-events-auto translate-x-0 opacity-100"
              : "pointer-events-none translate-x-2 opacity-0"
          }`}
        >
          <TOCMinimap items={tocItems} />
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-6xl items-start gap-10 px-4 py-10 sm:px-6 sm:py-12">
        <article className="flex w-full min-w-0 flex-1 flex-col gap-6 overflow-x-hidden">
          {/* Breadcrumb + Prev/Next */}
          <div className="flex items-center justify-between gap-2">
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link
                to="/ui"
                aria-label="All UI items"
                className="inline-flex shrink-0 items-center transition-colors hover:text-foreground"
              >
                <HouseIcon size={13} aria-hidden="true" />
              </Link>
              {segment ? (
                <>
                  <CaretRightIcon
                    size={11}
                    className="shrink-0 opacity-50"
                    aria-hidden="true"
                  />
                  <Link
                    to="/ui/$collection"
                    params={{ collection: segment }}
                    className="max-w-32 shrink-0 truncate transition-colors hover:text-foreground"
                  >
                    {getStudioSegmentLabel(segment, segment)}
                  </Link>
                </>
              ) : null}
              <CaretRightIcon
                size={11}
                className="shrink-0 opacity-50"
                aria-hidden="true"
              />
              <span
                aria-current="page"
                className="min-w-0 truncate font-medium text-foreground"
              >
                {title}
              </span>
            </nav>

            <div className="flex shrink-0 items-center gap-1">
              {prev ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label="Previous component"
                      onClick={goPrev}
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground/70 transition-colors hover:bg-muted/70 hover:text-foreground"
                    >
                      <ArrowLeftIcon size={15} aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-[10px]">
                    Previous <Kbd>←</Kbd>
                  </TooltipContent>
                </Tooltip>
              ) : null}

              {next ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label="Next component"
                      onClick={goNext}
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground/70 transition-colors hover:bg-muted/70 hover:text-foreground"
                    >
                      <ArrowRightIcon size={15} aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-[10px]">
                    Next <Kbd>→</Kbd>
                  </TooltipContent>
                </Tooltip>
              ) : null}
            </div>
          </div>

          {/* Title, Badges, Description, External Links */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h2>

              {item.isNew ? (
                <Badge
                  variant="outline"
                  size="sm"
                  shape="rounded"
                  className="gap-1.5 border-primary/30 bg-primary/10 text-[10px] font-medium text-primary"
                >
                  <BadgeDot pulse />
                  <span>New</span>
                </Badge>
              ) : item.isUpdated ? (
                <Badge
                  variant="success"
                  size="sm"
                  shape="rounded"
                  className="gap-1.5 text-[10px] font-medium"
                >
                  <BadgeDot pulse />
                  <span>Updated</span>
                </Badge>
              ) : null}

              {customBadge ? (
                <Badge
                  variant="secondary"
                  size="sm"
                  shape="rounded"
                  className="border-border/50 bg-secondary/70 text-[10px] font-medium text-secondary-foreground"
                >
                  <span>{customBadge}</span>
                </Badge>
              ) : null}
            </div>

            {description ? (
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {description}
              </p>
            ) : null}

            {links && (links.doc || links.api) ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {links.doc ? (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="h-7 gap-1.5 rounded-lg border-border/70 bg-transparent text-xs text-muted-foreground hover:text-foreground"
                  >
                    <a href={links.doc} target="_blank" rel="noreferrer">
                      <BookOpenIcon
                        size={14}
                        className="text-pp-primary"
                        aria-hidden="true"
                      />
                      <span>Docs</span>
                      <ArrowSquareOutIcon
                        size={12}
                        className="opacity-60"
                        aria-hidden="true"
                      />
                    </a>
                  </Button>
                ) : null}
                {links.api ? (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="h-7 gap-1.5 rounded-lg border-border/70 bg-transparent text-xs text-muted-foreground hover:text-foreground"
                  >
                    <a href={links.api} target="_blank" rel="noreferrer">
                      <CodeIcon
                        size={14}
                        className="text-pp-primary"
                        aria-hidden="true"
                      />
                      <span>API Reference</span>
                      <ArrowSquareOutIcon
                        size={12}
                        className="opacity-60"
                        aria-hidden="true"
                      />
                    </a>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Actions bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border/50 py-2.5">
            <DocActionsDropdown
              item={item}
              segment={segment}
              rawMdxContent={mdxData?.rawMdxContent}
            />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                play("tap", { emphasis: "subtle" })
                setCodeOpen(true)
              }}
              className="h-8 gap-1.5 rounded-lg px-3 text-xs text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            >
              <CodeIcon
                size={15}
                className="text-pp-primary"
                aria-hidden="true"
              />
              <span>View Source</span>
            </Button>
          </div>

          {/* MDX Content */}
          <div ref={contentRef} className="flex min-w-0 flex-col gap-5">
            {mdxData ? (
              <mdxData.Component components={studioMdxComponents} />
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Install
                  </p>
                  <CodeBlockCommand name={item.slug} className="mt-1" />
                </div>

                {item.dependencies && item.dependencies.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Dependencies
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {item.dependencies.map((dependency) => (
                        <li
                          key={dependency}
                          className="rounded-md border border-border/60 bg-muted/40 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                        >
                          {dependency}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            )}
          </div>
          {onScrollToStage ? (
            <div className="flex justify-start pt-4">
              <button
                type="button"
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  onScrollToStage()
                }}
                className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ArrowUpIcon size={13} aria-hidden="true" />
                <span>Back to preview</span>
              </button>
            </div>
          ) : null}
        </article>

        {headings.length > 0 ? (
          <aside
            aria-label="On this page"
            className="sticky top-20 hidden w-56 shrink-0 flex-col gap-3 lg:flex"
          >
            <p className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground/75 uppercase">
              On this page
            </p>
            <nav className="flex flex-col border-l border-border/60">
              {headings.map((heading) => {
                const isActive = activeHeading === heading.id
                const indentClass =
                  heading.level >= 4
                    ? "pl-7"
                    : heading.level === 3
                      ? "pl-5"
                      : "pl-3.5"

                return (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault()
                      play("tap", { emphasis: "subtle" })
                      scrollToHeading(`#${heading.id}`)
                    }}
                    className={`-ml-px truncate border-l-2 py-1.5 text-[13px] leading-snug transition-colors ${indentClass} ${
                      isActive
                        ? "border-primary font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                    }`}
                  >
                    {heading.text}
                  </a>
                )
              })}
            </nav>
            {onScrollToStage ? (
              <button
                type="button"
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  onScrollToStage()
                }}
                className="mt-1 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs text-muted-foreground/80 transition-colors hover:text-foreground"
              >
                <ArrowUpIcon size={12} aria-hidden="true" />
                <span>Back to preview</span>
              </button>
            ) : null}
          </aside>
        ) : null}
      </div>
    </section>
  )
}
