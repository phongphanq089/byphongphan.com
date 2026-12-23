import type { BlogTocHeading } from "../types"

export function formatBlogDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

interface LexicalNodeLike {
  type?: unknown
  tag?: unknown
  text?: unknown
  children?: unknown
}

function collectNodeText(node: unknown): string {
  if (!node || typeof node !== "object") return ""
  const item = node as LexicalNodeLike
  if (typeof item.text === "string") return item.text
  if (!Array.isArray(item.children)) return ""
  return item.children.map(collectNodeText).join("")
}

export function extractLexicalHeadings(content: unknown): BlogTocHeading[] {
  if (!content || typeof content !== "object") return []
  const root = (content as { root?: unknown }).root
  if (!root || typeof root !== "object") return []
  const children = (root as { children?: unknown }).children
  if (!Array.isArray(children)) return []

  const headings: BlogTocHeading[] = []
  const seenSlugs = new Map<string, number>()

  for (const child of children) {
    if (!child || typeof child !== "object") continue
    const node = child as LexicalNodeLike
    if (node.type !== "heading") continue
    if (node.tag !== "h2" && node.tag !== "h3") continue

    const text = collectNodeText(node).trim()
    if (!text) continue

    const baseSlug = slugifyHeading(text) || "section"
    const count = seenSlugs.get(baseSlug) ?? 0
    seenSlugs.set(baseSlug, count + 1)
    const id = count === 0 ? baseSlug : `${baseSlug}-${count}`

    headings.push({
      id,
      text,
      level: node.tag === "h2" ? 2 : 3,
    })
  }

  return headings
}
