import { MAIN_NAV_ITEMS } from "@/shared/config"

export interface FooterNavItem {
  name: string
  href: string
  shortcut?: string
  badge?: string
}

export const footerNavigation: FooterNavItem[] = MAIN_NAV_ITEMS.map((item) => ({
  name: item.title,
  href: item.link,
  badge: item.badge,
  shortcut: item.shortcut?.join(" "),
}))
