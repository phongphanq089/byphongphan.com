import type { MDXComponents } from "mdx/types"
import type React from "react"

import { mdxComponents } from "@/shared/ui/system/mdx-components"

import type { StudioItem } from "./types"
import {
  getRawRegistrySource,
  loadStudioSourceFiles,
} from "./unified-registry.adapter"

export interface StudioMdxFrontmatter {
  title?: string
  description?: string
  badge?: string
  links?: {
    doc?: string
    api?: string
  }
}

export interface StudioMdxData {
  Component: React.ComponentType<{ components?: MDXComponents }>
  frontmatter?: StudioMdxFrontmatter
  rawMdxContent: string | null
}

export interface StudioResolvedFile {
  /** Raw registry path relative to `src/registry/` (or variant path). */
  path: string
  /** Basename for compact tab display. */
  name: string
  code: string
  isVariant: boolean
  variantId?: string
}

interface MdxModuleExport {
  default: React.ComponentType<{
    components?: MDXComponents
  }>
  frontmatter?: StudioMdxFrontmatter
}

const componentModules = import.meta.glob<MdxModuleExport>(
  "../../../content/components/*.mdx"
)

const hookModules = import.meta.glob<MdxModuleExport>(
  "../../../content/hooks/*.mdx"
)

const rawComponentModules = import.meta.glob<string>(
  "../../../content/components/*.mdx",
  { query: "?raw", import: "default" }
)

const rawHookModules = import.meta.glob<string>(
  "../../../content/hooks/*.mdx",
  { query: "?raw", import: "default" }
)

const MDX_DATA_CACHE = new Map<string, StudioMdxData | null>()

// MDX docs are keyed by file name, e.g. `drawer.mdx` matches the `drawer` slug.
function findBySlug<T>(
  modules: Record<string, T>,
  slug: string
): T | undefined {
  const match = Object.keys(modules).find((filePath) => {
    const cleanPath = filePath.replace(/\?.*$/, "")
    return cleanPath.endsWith(`/${slug}.mdx`)
  })
  return match ? modules[match] : undefined
}

/**
 * Lazily load the MDX module (component + frontmatter) for a studio item, if one
 * exists. Blocks have no MDX docs — returns null so callers can fall back.
 */
export async function loadStudioMdxData(
  slug: string
): Promise<StudioMdxData | null> {
  if (MDX_DATA_CACHE.has(slug)) {
    return MDX_DATA_CACHE.get(slug) ?? null
  }

  const moduleLoader =
    findBySlug(componentModules, slug) ?? findBySlug(hookModules, slug)
  if (!moduleLoader) {
    MDX_DATA_CACHE.set(slug, null)
    return null
  }

  const rawLoader =
    findBySlug(rawComponentModules, slug) ?? findBySlug(rawHookModules, slug)

  const [module, raw] = await Promise.all([
    moduleLoader(),
    rawLoader ? rawLoader() : Promise.resolve(null),
  ])

  const data: StudioMdxData = {
    Component: module.default,
    frontmatter: module.frontmatter,
    rawMdxContent: typeof raw === "string" ? raw : null,
  }
  MDX_DATA_CACHE.set(slug, data)
  return data
}

/**
 * MDX wiring for the studio docs panel: identical to the site-wide docs
 * components, except `ComponentPreview` renders nothing (the interactive
 * preview lives on the stage next to the panel).
 */
export const studioMdxComponents: MDXComponents = {
  ...mdxComponents,
  ComponentPreview: () => null,
}

const VARIANT_PATH_PREFIX = "variants/"
const DEMO_PATH_PREFIX = "demos/components/"

/**
 * Resolve every source file a studio item ships: the main file, any helper
 * files, its demo file (if present), and its registered variant files.
 */
export async function loadStudioResolvedFiles(
  item: StudioItem
): Promise<StudioResolvedFile[]> {
  const mainFiles = await loadStudioSourceFiles(item)
  const main = mainFiles.map((file) => ({
    path: file.path,
    name: file.name,
    code: file.code,
    isVariant: false,
  }))

  const demoPath = `${DEMO_PATH_PREFIX}${item.slug}-demo.tsx`
  const demoCode = await getRawRegistrySource(demoPath)
  const demoFile: StudioResolvedFile[] = demoCode
    ? [
        {
          path: demoPath,
          name: `${item.slug}-demo.tsx`,
          code: demoCode,
          isVariant: true,
        },
      ]
    : []

  const seenPaths = new Set<string>(main.map((f) => f.path))
  if (demoFile.length > 0) seenPaths.add(demoPath)

  const variants = (
    await Promise.all(
      (item.variants ?? []).map(
        async (variant): Promise<StudioResolvedFile | null> => {
          const perVariantPath = `${VARIANT_PATH_PREFIX}${item.slug}/${variant.id}.tsx`
          const perVariantCode = await getRawRegistrySource(perVariantPath)
          if (perVariantCode) {
            return {
              path: perVariantPath,
              name: `${variant.id}.tsx`,
              code: perVariantCode,
              isVariant: true,
              variantId: variant.id,
            }
          }

          const groupedPath = `${VARIANT_PATH_PREFIX}${item.slug}-variants.tsx`
          const groupedCode = await getRawRegistrySource(groupedPath)
          if (groupedCode && !seenPaths.has(groupedPath)) {
            seenPaths.add(groupedPath)
            return {
              path: groupedPath,
              name: `${item.slug}-variants.tsx`,
              code: groupedCode,
              isVariant: true,
              variantId: variant.id,
            }
          }

          return null
        }
      )
    )
  ).filter((file): file is StudioResolvedFile => file !== null)

  return [...main, ...demoFile, ...variants]
}
