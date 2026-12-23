import { Check, Copy, RotateCcw } from "lucide-react"
import { type ReactNode, useState } from "react"

import { getBlogDemoById } from "@/content/blog-demos"
import { type EmbedProvider, parseEmbedUrl } from "@/shared/lib/embed"
import { cn } from "@/shared/lib/utils"

import { slugifyHeading } from "../lib/blog-utils"

interface LexicalNodeData {
  type?: string
  tag?: string
  text?: string
  format?: number | string
  detail?: number
  mode?: string
  style?: string
  url?: string
  rel?: string | null
  target?: string | null
  listType?: "bullet" | "number" | "check"
  start?: number
  value?: number
  checked?: boolean
  language?: string
  src?: string
  altText?: string
  caption?: string
  width?: 320 | 600 | 900 | "full"
  align?: "left" | "center" | "right"
  provider?: EmbedProvider
  demoId?: string
  title?: string
  templateColumns?: string
  children?: LexicalNodeData[]
}

const FORMAT_BOLD = 1
const FORMAT_ITALIC = 2
const FORMAT_STRIKETHROUGH = 4
const FORMAT_UNDERLINE = 8
const FORMAT_CODE = 16
const FORMAT_SUBSCRIPT = 32
const FORMAT_SUPERSCRIPT = 64

function collectPlainText(node: LexicalNodeData): string {
  if (typeof node.text === "string") return node.text
  if (node.type === "linebreak") return "\n"
  if (node.type === "tab") return "\t"
  if (!Array.isArray(node.children)) return ""
  return node.children.map(collectPlainText).join("")
}

function getAlignmentClass(format?: number | string): string {
  if (format === "center") return "text-center"
  if (format === "right") return "text-right"
  if (format === "justify") return "text-justify"
  return ""
}

function getImageWidthClass(width?: 320 | 600 | 900 | "full"): string {
  switch (width) {
    case 320:
      return "max-w-[320px]"
    case 600:
      return "max-w-[600px]"
    case 900:
      return "max-w-[900px]"
    case "full":
    default:
      return "w-full"
  }
}

function getMediaAlignClass(align?: "left" | "center" | "right"): string {
  switch (align) {
    case "left":
      return "mr-auto"
    case "right":
      return "ml-auto"
    case "center":
    default:
      return "mx-auto"
  }
}

function CodeBlockFrame({
  code,
  language,
}: {
  code: string
  language?: string
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="my-6 overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
        <span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          {language?.trim() || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex h-6 items-center gap-1.5 rounded-md border border-border bg-background px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {copied ? (
            <>
              <Check className="size-3" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.6] text-foreground">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function ShowcaseBlockStage({
  demoId,
  title,
}: {
  demoId: string
  title?: string
}) {
  const [resetKey, setResetKey] = useState(0)
  const demo = getBlogDemoById(demoId)

  if (!demo) {
    return (
      <div className="my-6 rounded-lg border border-border bg-card/50 px-4 py-3 font-mono text-xs text-muted-foreground">
        Interactive demo unavailable ({demoId})
      </div>
    )
  }

  const BadComp = demo.BadComponent
  const GoodComp = demo.GoodComponent
  const SingleComp = demo.Component

  return (
    <div className="my-7 overflow-hidden rounded-lg border border-border bg-card/40">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
              INTERACTIVE DEMO
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm font-medium text-foreground">
            {title || demo.title}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          aria-label="Reset interactive demo"
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <RotateCcw className="size-3" />
          <span>Reset</span>
        </button>
      </div>

      <div key={resetKey} className="p-4 sm:p-5">
        {demo.kind === "comparison" ? (
          <div className="grid grid-cols-1 gap-4 @[520px]:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
              <div className="space-y-1">
                <span className="font-mono text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
                  {demo.badLabel ?? "Before"}
                </span>
                {demo.badDescription && (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {demo.badDescription}
                  </p>
                )}
              </div>
              <div className="flex min-h-[120px] items-center justify-center rounded-md border border-dashed border-border p-3">
                {BadComp ? <BadComp /> : null}
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
              <div className="space-y-1">
                <span className="font-mono text-[10.5px] font-medium tracking-wider text-foreground uppercase">
                  {demo.goodLabel ?? "After"}
                </span>
                {demo.goodDescription && (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {demo.goodDescription}
                  </p>
                )}
              </div>
              <div className="flex min-h-[120px] items-center justify-center rounded-md border border-dashed border-border p-3">
                {GoodComp ? <GoodComp /> : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[140px] items-center justify-center rounded-md border border-border bg-background p-4">
            {SingleComp ? <SingleComp /> : null}
          </div>
        )}
      </div>
    </div>
  )
}

interface RenderContext {
  headingCounts: Map<string, number>
}

function renderTextNode(node: LexicalNodeData, key: string): ReactNode {
  const raw = node.text ?? ""
  if (!raw) return null

  const fmt = typeof node.format === "number" ? node.format : 0
  let content: ReactNode = raw

  if (fmt & FORMAT_CODE) {
    content = (
      <code className="rounded border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[0.875em] text-foreground">
        {content}
      </code>
    )
  }
  if (fmt & FORMAT_BOLD) {
    content = (
      <strong className="font-semibold text-foreground">{content}</strong>
    )
  }
  if (fmt & FORMAT_ITALIC) {
    content = <em>{content}</em>
  }
  if (fmt & FORMAT_UNDERLINE) {
    content = <u className="underline underline-offset-4">{content}</u>
  }
  if (fmt & FORMAT_STRIKETHROUGH) {
    content = <s>{content}</s>
  }
  if (fmt & FORMAT_SUBSCRIPT) {
    content = <sub>{content}</sub>
  }
  if (fmt & FORMAT_SUPERSCRIPT) {
    content = <sup>{content}</sup>
  }

  return <span key={key}>{content}</span>
}

function renderChildren(
  children: LexicalNodeData[] | undefined,
  ctx: RenderContext,
  keyPrefix: string
): ReactNode[] {
  if (!Array.isArray(children)) return []
  return children.map((child, idx) =>
    renderLexicalNode(child, ctx, `${keyPrefix}-${idx}`)
  )
}

function renderLexicalNode(
  node: LexicalNodeData,
  ctx: RenderContext,
  key: string
): ReactNode {
  switch (node.type) {
    case "text":
      return renderTextNode(node, key)

    case "linebreak":
      return <br key={key} />

    case "tab":
      return <span key={key}>{"\t"}</span>

    case "paragraph": {
      const children = renderChildren(node.children, ctx, key)
      const isEmpty =
        !node.children ||
        node.children.length === 0 ||
        (node.children.length === 1 &&
          node.children[0]?.type === "text" &&
          !node.children[0]?.text?.trim())

      if (isEmpty) {
        return <div key={key} className="h-3" aria-hidden="true" />
      }

      return (
        <p
          key={key}
          className={cn(
            "my-4 text-[15.5px] leading-[1.72] text-foreground/90 sm:text-base",
            getAlignmentClass(node.format)
          )}
        >
          {children}
        </p>
      )
    }

    case "heading": {
      const tag = node.tag ?? "h2"
      const text = collectPlainText(node).trim()
      const children = renderChildren(node.children, ctx, key)
      const alignClass = getAlignmentClass(node.format)

      let headingId: string | undefined
      if ((tag === "h2" || tag === "h3") && text) {
        const base = slugifyHeading(text) || "section"
        const count = ctx.headingCounts.get(base) ?? 0
        ctx.headingCounts.set(base, count + 1)
        headingId = count === 0 ? base : `${base}-${count}`
      }

      if (tag === "h1") {
        return (
          <h1
            key={key}
            className={cn(
              "mt-10 mb-4 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl",
              alignClass
            )}
          >
            {children}
          </h1>
        )
      }

      if (tag === "h2") {
        return (
          <h2
            key={key}
            id={headingId}
            className={cn(
              "group mt-10 mb-3.5 scroll-mt-28 border-b border-border/60 pb-2 text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-2xl xl:scroll-mt-20",
              alignClass
            )}
          >
            {children}
            {headingId && (
              <a
                href={`#${headingId}`}
                aria-label={`Link to ${text}`}
                className="ml-2 font-mono text-sm font-normal text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                #
              </a>
            )}
          </h2>
        )
      }

      if (tag === "h3") {
        return (
          <h3
            key={key}
            id={headingId}
            className={cn(
              "group mt-8 mb-2.5 scroll-mt-28 text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-xl xl:scroll-mt-20",
              alignClass
            )}
          >
            {children}
            {headingId && (
              <a
                href={`#${headingId}`}
                aria-label={`Link to ${text}`}
                className="ml-2 font-mono text-xs font-normal text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                #
              </a>
            )}
          </h3>
        )
      }

      return (
        <h4
          key={key}
          className={cn(
            "mt-6 mb-2 text-base font-semibold tracking-[-0.015em] text-foreground",
            alignClass
          )}
        >
          {children}
        </h4>
      )
    }

    case "link":
    case "autolink": {
      const href = node.url?.trim() || "#"
      const isExternal = /^https?:\/\//i.test(href)
      return (
        <a
          key={key}
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
        >
          {renderChildren(node.children, ctx, key)}
        </a>
      )
    }

    case "quote":
      return (
        <blockquote
          key={key}
          className="my-6 border-l-2 border-foreground/30 pl-4 text-[15px] leading-[1.7] text-muted-foreground italic"
        >
          {renderChildren(node.children, ctx, key)}
        </blockquote>
      )

    case "list": {
      const isOrdered = node.listType === "number"
      const isCheck = node.listType === "check"
      const Tag = isOrdered ? "ol" : "ul"
      return (
        <Tag
          key={key}
          start={isOrdered ? node.start : undefined}
          className={cn(
            "my-4 space-y-1.5 pl-5 text-[15.5px] leading-[1.7] text-foreground/90 sm:text-base",
            isOrdered
              ? "list-decimal"
              : isCheck
                ? "list-none pl-1"
                : "list-disc"
          )}
        >
          {renderChildren(node.children, ctx, key)}
        </Tag>
      )
    }

    case "listitem": {
      const hasCheck = typeof node.checked === "boolean"
      return (
        <li
          key={key}
          className={cn(
            "pl-1",
            hasCheck && "flex items-start gap-2.5 pl-0",
            node.checked && "text-muted-foreground line-through"
          )}
        >
          {hasCheck && (
            <span
              aria-hidden="true"
              className={cn(
                "mt-1.5 inline-flex size-4 shrink-0 items-center justify-center rounded border border-border font-mono text-[10px]",
                node.checked
                  ? "border-foreground bg-foreground text-background"
                  : "bg-background"
              )}
            >
              {node.checked ? "✓" : ""}
            </span>
          )}
          <div className="min-w-0 flex-1">
            {renderChildren(node.children, ctx, key)}
          </div>
        </li>
      )
    }

    case "code": {
      const code = collectPlainText(node)
      return <CodeBlockFrame key={key} code={code} language={node.language} />
    }

    case "horizontalrule":
      return <hr key={key} className="my-8 border-border" />

    case "image": {
      if (!node.src) return null
      return (
        <figure
          key={key}
          className={cn(
            "my-7 w-full",
            getImageWidthClass(node.width),
            getMediaAlignClass(node.align)
          )}
        >
          <div className="overflow-hidden rounded-lg border border-border bg-muted/20">
            <img
              src={node.src}
              alt={node.altText || node.caption || ""}
              loading="lazy"
              className="block h-auto w-full object-cover"
            />
          </div>
          {node.caption && (
            <figcaption className="mt-2 text-center font-mono text-xs text-muted-foreground">
              {node.caption}
            </figcaption>
          )}
        </figure>
      )
    }

    case "video": {
      if (!node.src) return null
      return (
        <figure
          key={key}
          className={cn(
            "my-7 w-full",
            getImageWidthClass(node.width),
            getMediaAlignClass(node.align)
          )}
        >
          <video
            src={node.src}
            controls
            playsInline
            preload="metadata"
            className="w-full rounded-lg border border-border bg-muted/20"
          />
          {node.caption && (
            <figcaption className="mt-2 text-center font-mono text-xs text-muted-foreground">
              {node.caption}
            </figcaption>
          )}
        </figure>
      )
    }

    case "embed": {
      if (!node.provider || !node.url) return null
      const parsed = parseEmbedUrl(node.provider, node.url)
      if (!parsed) {
        return (
          <div
            key={key}
            className="my-6 rounded-lg border border-border bg-card/50 p-4 text-sm"
          >
            <a
              href={node.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-border underline-offset-4 hover:decoration-foreground"
            >
              {node.url}
            </a>
          </div>
        )
      }

      if (parsed.provider === "tweet") {
        return (
          <div
            key={key}
            className="my-6 overflow-hidden rounded-lg border border-border bg-card/40"
          >
            <iframe
              src={parsed.embedUrl}
              title="Embedded post"
              loading="lazy"
              className="h-[420px] w-full border-0"
            />
          </div>
        )
      }

      return (
        <div
          key={key}
          className="my-6 aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted/20"
        >
          <iframe
            src={parsed.embedUrl}
            title={`Embedded ${parsed.provider}`}
            loading="lazy"
            allowFullScreen
            className="size-full border-0"
          />
        </div>
      )
    }

    case "collapsible-container": {
      const [titleNode, ...restNodes] = node.children ?? []
      return (
        <details
          key={key}
          className="my-5 rounded-lg border border-border bg-card/40 px-4 py-3"
        >
          {titleNode && (
            <summary className="cursor-pointer text-sm font-medium text-foreground select-none">
              {renderChildren(titleNode.children, ctx, `${key}-summary`)}
            </summary>
          )}
          <div className="mt-2.5 border-t border-border/60 pt-2.5 text-sm">
            {renderChildren(restNodes, ctx, `${key}-body`)}
          </div>
        </details>
      )
    }

    case "collapsible-content":
      return <div key={key}>{renderChildren(node.children, ctx, key)}</div>

    case "layout-container":
      return (
        <div
          key={key}
          style={
            {
              "--layout-cols": node.templateColumns || "1fr 1fr",
            } as React.CSSProperties
          }
          className="my-6 grid grid-cols-1 gap-4 @[540px]:[grid-template-columns:var(--layout-cols)]"
        >
          {renderChildren(node.children, ctx, key)}
        </div>
      )

    case "layout-item":
      return (
        <div
          key={key}
          className="min-w-0 rounded-lg border border-border/70 bg-card/30 p-3.5"
        >
          {renderChildren(node.children, ctx, key)}
        </div>
      )

    case "showcase":
      if (!node.demoId) return null
      return (
        <ShowcaseBlockStage key={key} demoId={node.demoId} title={node.title} />
      )

    default:
      if (Array.isArray(node.children) && node.children.length > 0) {
        return <div key={key}>{renderChildren(node.children, ctx, key)}</div>
      }
      return null
  }
}

export interface LexicalContentRendererProps {
  content: unknown
  className?: string
}

export function LexicalContentRenderer({
  content,
  className,
}: LexicalContentRendererProps) {
  const root =
    content && typeof content === "object"
      ? (content as { root?: LexicalNodeData }).root
      : undefined

  const children = Array.isArray(root?.children) ? root.children : []

  if (children.length === 0) {
    return (
      <p className="py-6 font-mono text-sm text-muted-foreground">
        No content available for this article yet.
      </p>
    )
  }

  const ctx: RenderContext = { headingCounts: new Map() }

  return (
    <div className={cn("min-w-0", className)}>
      {renderChildren(children, ctx, "root")}
    </div>
  )
}
