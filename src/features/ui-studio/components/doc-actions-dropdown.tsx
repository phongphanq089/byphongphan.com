import {
  ArrowUpRightIcon,
  CaretDownIcon,
  CheckIcon,
  CopyIcon,
} from "@phosphor-icons/react"
import { play } from "cuelume"
import { AnimatePresence, motion } from "motion/react"
import React, { useMemo, useState } from "react"

import { siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import { usePostHog } from "@/shared/providers/posthog-provider"
import { Button } from "@/shared/ui/core/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/core/dropdown-menu"
import {
  ChatGptIcon,
  ClaudeIcon,
  CursorIcon,
  GrokIcon,
  MarkdownIcon,
  V0Icon,
} from "@/shared/ui/icons/ai-icons"
import { GitHub } from "@/shared/ui/icons/github"

import type { StudioItem } from "../model/types"
import { getStudioSourceFiles } from "../model/unified-registry.adapter"

export interface DocItemInfo {
  slug: string
  title?: string
  name?: string
  description?: string
  collection?: string
  sourcePath?: string
}

export interface DocActionsDropdownProps {
  item: DocItemInfo
  segment?: string | null
  rawMdxContent?: string | null
  className?: string
  size?: "sm" | "default" | "lg"
}

export function DocActionsDropdown({
  item,
  rawMdxContent,
  className,
  size = "sm",
}: DocActionsDropdownProps) {
  const posthog = usePostHog()
  const [copied, setCopied] = useState(false)

  const itemTitle = item.title || item.name || item.slug
  const itemDesc = item.description || ""

  const docUrl = useMemo(
    () => `${siteConfig.url}/r/${item.slug}.md`,
    [item.slug]
  )

  const primarySourcePath = useMemo(() => {
    if (item.sourcePath) return item.sourcePath
    try {
      const sources = getStudioSourceFiles(item as StudioItem)
      return sources[0]?.path
    } catch {
      return undefined
    }
  }, [item])

  const githubUrl = useMemo(() => {
    if (!primarySourcePath) {
      return "https://github.com/phongphanq089/byphongphan.com"
    }
    return `https://github.com/phongphanq089/byphongphan.com/blob/main/src/registry/${primarySourcePath}`
  }, [primarySourcePath])

  const prompt = useMemo(
    () =>
      `Web search I'm looking at this component documentation: ${docUrl}
I want to use it in a React (TypeScript) project.
Help me understand how to use it step-by-step, including explaining key concepts, showing practical examples with TypeScript code, and pointing out common pitfalls.
Be ready to answer follow-up questions and help debug issues based on the documentation.`,
    [docUrl]
  )

  const handleCopy = async () => {
    const textToCopy =
      rawMdxContent ||
      `# ${itemTitle}\n\n> ${itemDesc}\n\nDocumentation: ${docUrl}`

    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      play("tap", { emphasis: "subtle" })
      posthog?.capture("registry_copy", {
        item_slug: item.slug,
        collection: item.collection,
        action: "copy_markdown",
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
    }
  }

  const openExternal = (url: string, action: string) => {
    play("tap", { emphasis: "subtle" })
    posthog?.capture("doc_action_opened", {
      item_slug: item.slug,
      collection: item.collection,
      action,
    })
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-border/80 bg-secondary/50 shadow-2xs transition-colors hover:border-border",
        className
      )}
    >
      {/* Primary Action: Copy page as markdown */}
      <Button
        type="button"
        variant="ghost"
        size={size === "lg" ? "default" : "sm"}
        onClick={handleCopy}
        className={cn(
          "gap-1.5 rounded-r-none border-r border-border/60 text-xs font-medium text-foreground hover:bg-accent/60",
          size === "lg" ? "h-9 px-3 text-sm" : "h-7 px-2.5 text-xs"
        )}
        title="Copy page as Markdown"
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="check"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="inline-flex items-center gap-1.5 text-emerald-500"
            >
              <CheckIcon size={14} aria-hidden="true" />
              <span>Copied</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="inline-flex items-center gap-1.5"
            >
              <CopyIcon
                size={14}
                className="text-pp-primary"
                aria-hidden="true"
              />
              <span>Copy page</span>
            </motion.span>
          )}
        </AnimatePresence>
      </Button>

      {/* Dropdown Menu Trigger for AI & Markdown Links */}
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Open with AI and view options"
          className={cn(
            "inline-flex cursor-pointer items-center justify-center rounded-r-lg border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none",
            size === "lg" ? "size-9 px-2" : "size-7 px-1"
          )}
        >
          <CaretDownIcon size={14} aria-hidden="true" />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="start"
          side="bottom"
          sideOffset={6}
          className="w-56 p-1.5 shadow-xl"
        >
          {/* Markdown & Repo Views */}
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => openExternal(docUrl, "view_markdown")}
              className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
            >
              <MarkdownIcon size={14} />
              <span>View as Markdown</span>
              <ArrowUpRightIcon
                size={12}
                className="ml-auto opacity-50"
                aria-hidden="true"
              />
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={handleCopy}
              className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
            >
              <CopyIcon
                size={14}
                className="text-muted-foreground"
                aria-hidden="true"
              />
              <span>Copy page as Markdown</span>
            </DropdownMenuItem>

            {primarySourcePath && (
              <DropdownMenuItem
                onClick={() => openExternal(githubUrl, "github")}
                className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
              >
                <GitHub size={14} />
                <span>Open in GitHub</span>
                <ArrowUpRightIcon
                  size={12}
                  className="ml-auto opacity-50"
                  aria-hidden="true"
                />
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="my-1" />

          {/* AI Assistants Section */}
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-1.5 py-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase select-none">
              Ask with AI
            </DropdownMenuLabel>

            <DropdownMenuItem
              onClick={() =>
                openExternal(
                  `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
                  "chatgpt"
                )
              }
              className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
            >
              <ChatGptIcon size={14} />
              <span>Open in ChatGPT</span>
              <ArrowUpRightIcon
                size={12}
                className="ml-auto opacity-50"
                aria-hidden="true"
              />
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                openExternal(
                  `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
                  "claude"
                )
              }
              className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
            >
              <ClaudeIcon size={14} />
              <span>Open in Claude</span>
              <ArrowUpRightIcon
                size={12}
                className="ml-auto opacity-50"
                aria-hidden="true"
              />
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                openExternal(
                  `cursor://anysphere.cursor-always-local/open-remote?url=${encodeURIComponent(docUrl)}`,
                  "cursor"
                )
              }
              className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
            >
              <CursorIcon size={14} />
              <span>Open in Cursor</span>
              <ArrowUpRightIcon
                size={12}
                className="ml-auto opacity-50"
                aria-hidden="true"
              />
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                openExternal(
                  `https://v0.dev/chat?q=${encodeURIComponent(prompt)}`,
                  "v0"
                )
              }
              className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
            >
              <V0Icon size={14} />
              <span>Open in v0</span>
              <ArrowUpRightIcon
                size={12}
                className="ml-auto opacity-50"
                aria-hidden="true"
              />
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                openExternal(
                  `https://x.com/i/grok?text=${encodeURIComponent(prompt)}`,
                  "grok"
                )
              }
              className="cursor-pointer gap-2 py-1.5 text-xs font-medium"
            >
              <GrokIcon size={14} />
              <span>Open in Grok</span>
              <ArrowUpRightIcon
                size={12}
                className="ml-auto opacity-50"
                aria-hidden="true"
              />
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
