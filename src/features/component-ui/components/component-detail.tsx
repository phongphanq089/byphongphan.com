import { Link, useNavigate } from "@tanstack/react-router"
import { play } from "cuelume"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  ExternalLink,
} from "lucide-react"
import type { MDXComponents } from "mdx/types"
import { useMemo } from "react"

import { DocActionsDropdown } from "@/features/ui-studio/components/doc-actions-dropdown"
import { COMPONENT_DEMOS } from "@/registry/demos"
import { siteConfig } from "@/shared/config"
import { useKeyboardShortcuts } from "@/shared/hooks/use-keyboard-shortcuts"
import { extractTocFromMarkdown } from "@/shared/lib/toc"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import { CodeBlockCommand } from "@/shared/ui/core/code-block"
import { Kbd } from "@/shared/ui/core/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
import { DocDetailLayout } from "@/widgets/doc-detail-layout"

import { mdxComponents } from "../../../shared/ui/system/mdx-components"
import { COMPONENTS_DATA } from "../components-data"
import type { ComponentItem } from "../types"
import { ComponentQuickNav } from "./component-quick-nav"
import { ComponentStagePreview } from "./component-stage-preview"

export interface ComponentFrontmatter {
  title?: string
  description?: string
  base?: string
  component?: boolean
  links?: {
    doc?: string
    api?: string
  }
  badge?: string
}

interface MdxModuleExport {
  default: React.ComponentType<{
    components?: MDXComponents
  }>
  frontmatter?: ComponentFrontmatter
}

const mdxModules = import.meta.glob<MdxModuleExport>(
  "../../../content/components/*.mdx",
  { eager: true }
)

const rawMdxModules = import.meta.glob<string>(
  "../../../content/components/*.mdx",
  {
    query: "?raw",
    import: "default",
    eager: true,
  }
)

interface ComponentDetailProps {
  component: ComponentItem
}

export function ComponentDetail({ component }: ComponentDetailProps) {
  const mdxData = useMemo(() => {
    const matchingKey = Object.keys(mdxModules).find((filePath) => {
      const cleanPath = filePath.replace(/\?.*$/, "")
      return cleanPath.endsWith(`/${component.slug}.mdx`)
    })
    if (!matchingKey) return null
    return {
      Component: mdxModules[matchingKey].default,
      frontmatter: mdxModules[matchingKey].frontmatter,
    }
  }, [component.slug])

  const LiveDemo = COMPONENT_DEMOS[component.slug]

  // Find previous and next components
  const { prevComponent, nextComponent } = useMemo(() => {
    const currentIndex = COMPONENTS_DATA.findIndex((c) => c.id === component.id)
    const prev =
      currentIndex > 0 ? COMPONENTS_DATA[currentIndex - 1] : undefined
    const next =
      currentIndex < COMPONENTS_DATA.length - 1
        ? COMPONENTS_DATA[currentIndex + 1]
        : undefined
    return { prevComponent: prev, nextComponent: next }
  }, [component.id])

  const navigation = useNavigate()

  useKeyboardShortcuts(
    "left",
    () => {
      if (!prevComponent) return
      play("attention", { direction: "back", emphasis: "subtle" })
      navigation({
        to: "/ui/$collection/$slug",
        params: {
          collection: prevComponent.category,
          slug: prevComponent.slug,
        },
      })
    },
    {
      enabled: Boolean(prevComponent),
      preventDefault: true,
    }
  )

  useKeyboardShortcuts(
    "right",
    () => {
      if (!nextComponent) return
      play("attention", { direction: "forward", emphasis: "subtle" })
      navigation({
        to: "/ui/$collection/$slug",
        params: {
          collection: nextComponent.category,
          slug: nextComponent.slug,
        },
      })
    },
    {
      enabled: Boolean(nextComponent),
      preventDefault: true,
    }
  )

  const rawMdxContent = useMemo(() => {
    const matchingKey = Object.keys(rawMdxModules).find((filePath) => {
      const cleanPath = filePath.replace(/\?.*$/, "")
      return cleanPath.endsWith(`/${component.slug}.mdx`)
    })
    if (matchingKey) {
      const moduleValue = rawMdxModules[matchingKey]
      if (typeof moduleValue === "string") return moduleValue
    }
    return null
  }, [component.slug])

  const tocItems = useMemo(
    () =>
      rawMdxContent
        ? extractTocFromMarkdown(rawMdxContent, { includeOverview: true })
        : [],
    [rawMdxContent]
  )

  const title = mdxData?.frontmatter?.title ?? component.name
  const description = mdxData?.frontmatter?.description ?? component.description
  const links = mdxData?.frontmatter?.links

  return (
    <DocDetailLayout
      sidebar={
        <ComponentQuickNav
          currentCategory={component.category}
          currentSlug={component.slug}
          currentTitle={title}
        />
      }
      tocItems={tocItems}
    >
      {/* ── Overview Section ── */}
      <div
        id="overview"
        className="relative flex scroll-m-20 flex-col justify-between gap-6 border-b border-border"
      >
        <div className="relative z-10 flex flex-col gap-4 px-4 py-6 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <h1 className="section-heading text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
                  {title}
                </h1>

                {component.isNew ? (
                  <Badge
                    variant="outline"
                    className="h-5 gap-1.5 rounded border-primary/30 bg-primary/10 px-2 text-[8px] font-semibold tracking-wider text-primary uppercase shadow-[0_0_10px_var(--pp-primary-glow)]"
                  >
                    New
                  </Badge>
                ) : component.isUpdated ? (
                  <Badge
                    variant="outline"
                    className="h-5 gap-1.5 rounded border-emerald-500/30 bg-emerald-500/10 px-2 text-[8px] font-semibold tracking-wider text-emerald-600 uppercase shadow-[0_0_10px_rgba(16,185,129,0.25)] dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-400"
                  >
                    Updated
                  </Badge>
                ) : null}

                {mdxData?.frontmatter?.badge && (
                  <Badge
                    variant="outline"
                    className="h-5 gap-1.5 rounded border-primary/30 bg-primary px-2 text-[8px] font-semibold tracking-wider text-white uppercase shadow-[0_0_10px_var(--pp-primary-glow)] dark:text-background"
                  >
                    {mdxData.frontmatter.badge}
                  </Badge>
                )}
              </div>

              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {description}
              </p>

              {links && (links.doc || links.api) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {links.doc && (
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="h-7 gap-1.5 rounded-lg border-border/80 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <a href={links.doc} target="_blank" rel="noreferrer">
                        <BookOpen className="size-3 text-pp-primary" />
                        <span>Docs</span>
                        <ExternalLink className="size-2.5 opacity-60" />
                      </a>
                    </Button>
                  )}
                  {links.api && (
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="h-7 gap-1.5 rounded-lg border-border/80 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <a href={links.api} target="_blank" rel="noreferrer">
                        <Code2 className="size-3 text-pp-primary" />
                        <span>API Reference</span>
                        <ExternalLink className="size-2.5 opacity-60" />
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          <CodeBlockCommand name={component.slug} />
        </div>

        {/* Sub-bar */}
        <div className="relative flex flex-col justify-between gap-4 border-t border-border px-4 py-3 md:px-6">
          <div className="flex items-center justify-between">
            <Button variant={"ghost"} asChild>
              <Link to={`/ui/${component.category}` as never}>
                <ArrowLeft className="size-3.5" />
                <span className="capitalize">{component.category}</span>
              </Link>
            </Button>

            <div className="flex items-center gap-2">
              <DocActionsDropdown
                item={component}
                segment={component.category}
                rawMdxContent={rawMdxContent}
                size="lg"
              />

              <div className="flex items-center gap-2">
                {prevComponent ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="secondary"
                        size="icon"
                        asChild
                        onClick={() =>
                          play("attention", {
                            direction: "back",
                            emphasis: "subtle",
                          })
                        }
                      >
                        <Link
                          to="/ui/$collection/$slug"
                          params={{
                            collection: prevComponent.category,
                            slug: prevComponent.slug,
                          }}
                        >
                          <ArrowLeft className="size-4 opacity-50" />
                        </Link>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-[10px]">
                      Previous Component{" "}
                      <Kbd>
                        <ArrowLeft />
                      </Kbd>
                    </TooltipContent>
                  </Tooltip>
                ) : null}

                {nextComponent ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="secondary"
                        size="icon"
                        asChild
                        onClick={() =>
                          play("attention", {
                            direction: "forward",
                            emphasis: "subtle",
                          })
                        }
                      >
                        <Link
                          to="/ui/$collection/$slug"
                          params={{
                            collection: nextComponent.category,
                            slug: nextComponent.slug,
                          }}
                        >
                          <ArrowRight className="size-4 opacity-50" />
                        </Link>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-[10px]">
                      Next Component{" "}
                      <Kbd>
                        <ArrowRight />
                      </Kbd>
                    </TooltipContent>
                  </Tooltip>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content Section (MDX / Demo) ── */}
      {mdxData?.Component ? (
        <div id="mdx-content" className="border-b border-border p-4 lg:p-8">
          <div className="mx-auto w-full">
            <mdxData.Component components={mdxComponents} />
          </div>
        </div>
      ) : LiveDemo ? (
        <div
          id="interactive-demo"
          className="border-b border-border p-4 lg:p-8"
        >
          <ComponentStagePreview
            slug={component.slug}
            liveDemo={LiveDemo}
            code={`// ${component.name} — documentation coming soon.\n// Install via:\n// npx shadcn@latest add ${siteConfig.registry.namespace}/${component.slug}`}
          />
        </div>
      ) : (
        <div
          id="coming-soon"
          className="flex flex-col items-center justify-center gap-4 border-b border-border py-20 text-center"
        >
          <p className="text-sm font-medium text-muted-foreground">
            Documentation coming soon.
          </p>
          <p className="text-xs text-muted-foreground/60">
            Install the component via the command above to get started.
          </p>
        </div>
      )}
    </DocDetailLayout>
  )
}
