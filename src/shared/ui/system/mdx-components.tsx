import React from "react"

import {
  CodeBlock as CoreCodeBlock,
  CodeBlockCopyButton,
  markdownCodeProps,
} from "@/registry/ui/code-block"
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/ui/table"
import { siteConfig } from "@/shared/config"
import { extractTextFromNode, slugify } from "@/shared/lib/toc"
import { cn } from "@/shared/lib/utils"
import { CodeBlockCommand } from "@/shared/ui/core/code-block"

import { ApiReference } from "../../../features/component-ui/components/api-reference"
import { InstallationGuide } from "../../../features/component-ui/components/installation-guide"
import {
  CodeTabs,
  ComponentPreview,
  ComponentSource,
  Step,
  Steps,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../features/component-ui/components/mdx-custom-components"
import { PropsTable } from "../../../features/component-ui/components/props-table"
import { UsageGuide } from "../../../features/component-ui/components/usage-guide"
import { VariantsGrid } from "../../../features/component-ui/components/variants-grid"

export function SiteUrl({
  path = "",
  className,
}: {
  path?: string
  className?: string
}) {
  const cleanPath = path ? (path.startsWith("/") ? path : `/${path}`) : ""
  const fullUrl = `${siteConfig.url}${cleanPath}`
  return (
    <span className={cn("font-mono text-xs text-primary", className)}>
      {fullUrl}
    </span>
  )
}

function MdxCodeBlock(
  props: React.HTMLAttributes<HTMLPreElement> & { "data-code"?: string }
) {
  const { code, language } = markdownCodeProps(props)
  const rawCode = (code || props["data-code"] || "").trim()

  if (!rawCode) {
    return (
      <pre
        className={cn(
          "overflow-x-auto p-4 text-xs leading-relaxed text-foreground",
          props.className
        )}
        {...props}
      />
    )
  }

  // Normalize site url placeholders like @site or {siteUrl}
  const finalCode = rawCode
    .replaceAll("@site", siteConfig.url)
    .replaceAll("{{siteUrl}}", siteConfig.url)
    .replaceAll("{siteUrl}", siteConfig.url)

  // Automatically render single-line package/CLI commands with CodeBlockCommand
  const isCliCommand =
    (language === "bash" || language === "sh" || language === "shell") &&
    !finalCode.includes("\n") &&
    /^(npx|npm\s+(install|i|create|run)|pnpm\s+(add|dlx|create)|yarn\s+(add|dlx|create)|bun\s+(add|x))\b/.test(
      finalCode
    )

  if (isCliCommand) {
    return <CodeBlockCommand command={finalCode} className="my-3" />
  }

  return (
    <CoreCodeBlock
      code={finalCode}
      language={language}
      className={cn("my-3", props.className)}
    >
      <CodeBlockCopyButton position="pinned" />
    </CoreCodeBlock>
  )
}

/**
 * Automatically appends ?utm_source=<hostname> to external URLs
 * so external project owners and authors recognize referrals from byphongphan.com.
 */
export function withUtmSource(url?: string): string | undefined {
  if (!url) return url
  if (!url.startsWith("http://") && !url.startsWith("https://")) return url

  try {
    const parsed = new URL(url)
    const currentHost = new URL(siteConfig.url).hostname

    // Skip internal site domains, subdomains, and local dev
    if (
      parsed.hostname === currentHost ||
      parsed.hostname.endsWith(`.${currentHost}`) ||
      parsed.hostname === "localhost"
    ) {
      return url
    }

    // Append utm_source if not already present
    if (!parsed.searchParams.has("utm_source")) {
      parsed.searchParams.set("utm_source", currentHost)
    }

    return parsed.toString()
  } catch {
    return url
  }
}

export const mdxComponents = {
  a: ({
    href,
    className,
    children,
    target,
    rel,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const finalHref = withUtmSource(href)
    const isExternal =
      typeof href === "string" &&
      (href.startsWith("http://") || href.startsWith("https://"))

    return (
      <a
        href={finalHref}
        target={target ?? (isExternal ? "_blank" : undefined)}
        rel={rel ?? (isExternal ? "noreferrer noopener" : undefined)}
        className={cn(
          "font-medium text-foreground underline decoration-border/60 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary",
          className
        )}
        {...props}
      >
        {children}
      </a>
    )
  },
  h1: ({
    className,
    children,
    id,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const headingId = id || slugify(extractTextFromNode(children))
    return (
      <h1
        id={headingId}
        className={cn(
          "mt-8 mb-3 scroll-m-20 text-3xl font-semibold tracking-[-0.03em] text-foreground first:mt-0",
          className
        )}
        {...props}
      >
        {children}
      </h1>
    )
  },
  h2: ({
    className,
    children,
    id,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const headingId = id || slugify(extractTextFromNode(children))
    return (
      <h2
        id={headingId}
        className={cn(
          "mt-8 mb-3 scroll-m-20 text-xl font-semibold tracking-tight text-foreground first:mt-0 [hr+&]:mt-6",
          className
        )}
        {...props}
      >
        {children}
      </h2>
    )
  },
  h3: ({
    className,
    children,
    id,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const headingId = id || slugify(extractTextFromNode(children))
    return (
      <h3
        id={headingId}
        className={cn(
          "mt-6 mb-2.5 scroll-m-20 text-base font-semibold tracking-tight text-foreground first:mt-0",
          className
        )}
        {...props}
      >
        {children}
      </h3>
    )
  },
  p: ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p
      className={cn(
        "my-3 text-sm leading-relaxed text-muted-foreground first:mt-0 last:mb-0",
        className
      )}
      {...props}
    />
  ),
  ul: ({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
    <ul
      className={cn(
        "my-3 ml-5 list-disc text-sm text-muted-foreground [&>li]:mt-1.5",
        className
      )}
      {...props}
    />
  ),
  ol: ({ className, ...props }: React.HTMLAttributes<HTMLOListElement>) => (
    <ol
      className={cn(
        "my-3 ml-5 list-decimal text-sm text-muted-foreground [&>li]:mt-1.5",
        className
      )}
      {...props}
    />
  ),
  li: ({ className, ...props }: React.HTMLAttributes<HTMLLIElement>) => (
    <li className={cn("text-sm text-muted-foreground", className)} {...props} />
  ),
  blockquote: ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
    <blockquote
      className={cn(
        "my-4 border-l-2 border-primary/60 pl-4 text-xs text-muted-foreground italic",
        className
      )}
      {...props}
    />
  ),
  hr: ({ ...props }: React.HTMLAttributes<HTMLHRElement>) => (
    <hr className="my-6 border-border/60" {...props} />
  ),
  pre: MdxCodeBlock,
  code: ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
    <code
      className={cn(
        "rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-foreground",
        className
      )}
      {...props}
    />
  ),
  table: (props: React.HTMLAttributes<HTMLTableElement>) => (
    <PropsTable {...props} />
  ),
  thead: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <TableHeader
      className={cn(
        "border-b border-border/60 bg-muted/40 dark:border-white/10 dark:bg-white/[0.03] [&_tr]:border-b-0",
        className
      )}
      {...props}
    />
  ),
  tbody: ({
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <TableBody
      className={cn(
        "divide-y divide-border/50 dark:divide-white/[0.07] [&_tr:last-child]:border-0",
        className
      )}
      {...props}
    />
  ),
  tr: ({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
    <TableRow
      className={cn(
        "border-b border-border/50 transition-colors hover:bg-muted/25 data-[state=selected]:bg-muted dark:border-white/[0.07] dark:hover:bg-white/[0.02]",
        className
      )}
      {...props}
    />
  ),
  th: ({
    className,
    ...props
  }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
    <TableHead
      className={cn(
        "h-10 px-4 text-left align-middle text-xs font-semibold tracking-tight text-foreground select-none",
        className
      )}
      {...props}
    />
  ),
  td: ({
    className,
    children,
    ...props
  }: React.TdHTMLAttributes<HTMLTableCellElement>) => {
    const isDash =
      typeof children === "string" &&
      (children.trim() === "-" || children.trim() === "—")

    return (
      <TableCell
        className={cn(
          "px-4 py-3 align-middle text-[13px] leading-relaxed text-muted-foreground",
          "first:font-medium first:text-foreground",
          className
        )}
        {...props}
      >
        {isDash ? (
          <span className="font-mono text-xs text-muted-foreground/40 select-none">
            —
          </span>
        ) : (
          children
        )}
      </TableCell>
    )
  },
  PropsTable,
  ApiReference,
  InstallationGuide,
  UsageGuide,
  VariantsGrid,
  ComponentPreview,
  CodeTabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Steps,
  Step,
  ComponentSource,
  CodeBlockCommand,
  SiteUrl,
}
