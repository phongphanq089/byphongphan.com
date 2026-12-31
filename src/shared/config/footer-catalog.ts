import { SHOWCASE_ITEMS } from "@/features/home/section-components/showcase-data"
import manifest from "@/registry/manifest.json"
import { BLOCK_FILTER_TABS } from "@/shared/config/categories.config"

type ManifestEntry = {
  category: string
  slug: string
  isNew?: boolean
  isUpdated?: boolean
}

const COMPONENT_BY_SLUG = new Map(
  (manifest.components as ManifestEntry[]).map((entry) => [entry.slug, entry])
)

const BLOCK_BY_SLUG = new Map(
  (manifest.blocks as ManifestEntry[]).map((entry) => [entry.slug, entry])
)

export const CATALOG_COUNTS = {
  components: SHOWCASE_ITEMS.length,
  blockCategories: BLOCK_FILTER_TABS.length,
  hooks: manifest.hooks.length,
} as const

export const FEATURED_FOOTER_COMPONENTS = SHOWCASE_ITEMS.slice(0, 12).map(
  (item) => {
    const entry = COMPONENT_BY_SLUG.get(item.slug)
    return {
      slug: item.slug,
      title: item.title,
      isNew: Boolean(entry?.isNew),
      isUpdated: Boolean(entry?.isUpdated),
      href: entry?.category
        ? `/ui/${entry.category}/${item.slug}`
        : `/ui/craft/${item.slug}`,
    }
  }
)

export const FEATURED_FOOTER_BLOCKS = [
  { slug: "not-found-01", title: "Not Found 01" },
  { slug: "not-found-02", title: "Not Found Gravity" },
  { slug: "not-found-03", title: "Not Found Pixel Trail" },
  { slug: "not-found-04", title: "Not Found ASCII Skyline" },
  { slug: "login-01", title: "Login 01" },
  { slug: "stats-cards-01", title: "Stats Cards 01" },
  { slug: "koi-background", title: "Koi Background" },
].map((item) => {
  const entry = BLOCK_BY_SLUG.get(item.slug)
  return {
    ...item,
    isNew: Boolean(entry?.isNew),
    isUpdated: Boolean(entry?.isUpdated),
  }
})

export const FEATURED_FOOTER_HOOKS = [
  { slug: "use-click-outside", name: "useClickOutside" },
  { slug: "use-media-query", name: "useMediaQuery" },
  { slug: "use-copy-to-clipboard", name: "useCopyToClipboard" },
  { slug: "use-intersection-observer", name: "useIntersectionObserver" },
  { slug: "use-debounce", name: "useDebounce" },
  { slug: "use-debounced-callback", name: "useDebouncedCallback" },
  { slug: "use-local-storage", name: "useLocalStorage" },
  { slug: "use-toggle", name: "useToggle" },
  { slug: "use-previous", name: "usePrevious" },
  { slug: "use-hover", name: "useHover" },
  { slug: "use-prevent-body-scroll", name: "usePreventBodyScroll" },
  { slug: "use-scroll-position", name: "useScrollPosition" },
] as const
