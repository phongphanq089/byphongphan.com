import { REGISTRY_ITEMS } from "@/registry/registry"
import type { RegistryItem } from "@/registry/schema"
import {
  HOME_TOC_ITEMS,
  MAIN_NAV_ITEMS,
  type NavItemConfig,
  siteConfig,
  type TOCItemConfig,
} from "@/shared/config"

// ── Types ─────────────────────────────────────────────────────────────

export type CommandMenuItem = {
  id: string
  title: string
  description?: string
  shortcut?: string[]
  sequence?: string[]
  keywords?: string[]
  group: string
  to?: string
  externalUrl?: string
  action?:
    "theme-light" | "theme-dark" | "theme-system" | "toggle-music" | string
  badge?: string
}

export type CommandMenuGroup = {
  id: string
  heading: string
}

// ── Groups Definition ────────────────────────────────────────────────

export const COMMAND_GROUPS: CommandMenuGroup[] = [
  { id: "menu", heading: "Menu" },
  { id: "sections", heading: "Sections" },
  { id: "components-ui", heading: "Component UI" },
  { id: "blocks", heading: "Blocks" },
  { id: "hooks", heading: "Hooks" },
  { id: "showcase", heading: "Components Showcase" },
  { id: "theme", heading: "Theme & System" },
  { id: "social", heading: "Social & Contact" },
]

// ── 1. Navigation items (derived directly from MAIN_NAV_ITEMS) ───────

function buildNavigationMenuItems(): CommandMenuItem[] {
  return MAIN_NAV_ITEMS.map((item: NavItemConfig) => ({
    id: `nav-${item.id}`,
    title: item.title,
    description: item.description ?? `Go to ${item.title}`,
    shortcut: item.shortcut,
    sequence: item.shortcut?.map((k) => k.toLowerCase()),
    keywords: item.keywords ?? [item.id, item.title.toLowerCase()],
    group: "menu",
    to: item.link,
  }))
}

// ── 2. Section scroll items (derived directly from HOME_TOC_ITEMS) ───

function buildSectionMenuItems(): CommandMenuItem[] {
  return HOME_TOC_ITEMS.map((item: TOCItemConfig, index: number) => {
    const hash = item.url.startsWith("#") ? item.url : `#${item.url}`
    const id = hash.replace("#", "")
    const title = typeof item.title === "string" ? item.title : id
    const shortcut = item.shortcut ?? ["#", String(index + 1)]

    return {
      id: `sec-${id}`,
      title,
      description: item.description ?? `Jump to ${title} section`,
      shortcut,
      sequence: shortcut.map((k) => k.toLowerCase()),
      keywords: item.keywords ?? [id, title.toLowerCase()],
      group: "sections",
      to: `/${hash}`,
    }
  })
}

// ── 3. Registry items (derived directly from REGISTRY_ITEMS) ─────────

function buildRegistryMenuItems(): CommandMenuItem[] {
  return REGISTRY_ITEMS.map((item: RegistryItem) => {
    const group =
      item.type === "registry:block"
        ? "blocks"
        : item.type === "registry:hook"
          ? "hooks"
          : "components-ui"
    const categorySlug = item.category

    return {
      id: `registry-${item.name}`,
      title: item.title,
      description: item.description,
      keywords: [
        item.name,
        item.title.toLowerCase(),
        item.category,
        item.type.replace("registry:", ""),
        ...(item.dependencies ?? []),
      ],
      group,
      badge: item.isNew ? "New" : undefined,
      to: `/ui/${categorySlug}/${item.name}`,
    }
  })
}

// ── 5. Theme & System Actions ────────────────────────────────────────

const THEME_ACTION_ITEMS: CommandMenuItem[] = [
  {
    id: "action-theme-dark",
    title: "Dark Mode",
    description: "Switch interface to dark blueprint theme",
    shortcut: ["T", "D"],
    sequence: ["t", "d"],
    keywords: ["theme dark", "dark mode", "night"],
    group: "theme",
    action: "theme-dark",
  },
  {
    id: "action-theme-light",
    title: "Light Mode",
    description: "Switch interface to clean light theme",
    shortcut: ["T", "L"],
    sequence: ["t", "l"],
    keywords: ["theme light", "light mode", "day"],
    group: "theme",
    action: "theme-light",
  },
  {
    id: "action-theme-system",
    title: "System Theme",
    description: "Sync theme with your OS preference",
    shortcut: ["T", "S"],
    sequence: ["t", "s"],
    keywords: ["theme system", "auto"],
    group: "theme",
    action: "theme-system",
  },
]

// ── 6. Social & Contact items (derived directly from siteConfig) ─────

function buildSocialMenuItems(): CommandMenuItem[] {
  return Object.entries(siteConfig.social).map(([key, item]) => {
    const isEmail = key === "email"
    const isPhone = key === "phone"
    const href =
      item.href.startsWith("http://") ||
      item.href.startsWith("https://") ||
      item.href.startsWith("mailto:") ||
      item.href.startsWith("tel:")
        ? item.href
        : `https://${item.href}`

    let description = `Open ${item.name}`
    if (isEmail) {
      description = `Get in touch: ${siteConfig.author.email}`
    } else if (isPhone) {
      description = `Direct phone contact: ${siteConfig.author.phone}`
    } else if ("username" in item && item.username) {
      description = `Check profile @${item.username}`
    }

    return {
      id: `social-${key}`,
      title: isEmail
        ? "Send Email"
        : isPhone
          ? "Call Phone"
          : `${item.name} Profile`,
      description,
      keywords: [key, item.name.toLowerCase(), "social", "contact", "lien he"],
      group: "social",
      externalUrl: href,
    }
  })
}

// ── Merged items for Command Palette ─────────────────────────────────

export const COMMAND_MENU_ITEMS: CommandMenuItem[] = [
  ...buildNavigationMenuItems(),
  ...buildSectionMenuItems(),
  ...buildRegistryMenuItems(),
  ...THEME_ACTION_ITEMS,
  ...buildSocialMenuItems(),
]
