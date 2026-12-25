import {
  ArrowLeftIcon,
  BoldIcon,
  EllipsisIcon,
  ItalicIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  UnderlineIcon,
} from "lucide-react"

import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuGroup,
  GlassDropdownMenuLabel,
  GlassDropdownMenuLinkItem,
  GlassDropdownMenuTrigger,
} from "@/registry/animated/glass-dropdown-menu"
import {
  GlassGroup,
  GlassGroupItem,
  GlassGroupSeparator,
  GlassGroupText,
} from "@/registry/animated/glass-group"
import { useTheme } from "@/shared/providers/theme-provider"

const HEADER_LINKS = [
  { label: "Home", href: "/" },
  { label: "Components", href: "/ui" },
  { label: "Blog", href: "/blog" },
  { label: "Resources", href: "/resources" },
]

const GLASS_COMPONENTS = [
  { label: "Glass Button", href: "/ui/glass/glass-button" },
  { label: "Glass Select", href: "/ui/glass/glass-select" },
  { label: "Glass Dropdown Menu", href: "/ui/glass/glass-dropdown-menu" },
  { label: "Glass Popover", href: "/ui/glass/glass-popover" },
  { label: "Glass Combobox", href: "/ui/glass/glass-combobox" },
  { label: "Glass Date Picker", href: "/ui/glass/glass-date-picker" },
  { label: "Glass Slider", href: "/ui/glass/glass-slider" },
  { label: "Glass Checkbox", href: "/ui/glass/glass-checkbox" },
  { label: "Glass Radio", href: "/ui/glass/glass-radio" },
  { label: "Glass Switch", href: "/ui/glass/glass-switch" },
  { label: "Glass Tabs", href: "/ui/glass/glass-tabs" },
  { label: "Glass Group", href: "/ui/glass/glass-group" },
]

export function GlassGroupDemo() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-8 p-6">
      {/* Nested Action Toolbar */}
      <div className="flex flex-col items-center gap-2.5">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Nested Action Toolbar
        </span>
        <GlassGroup aria-label="Site navigation toolbar">
          {/* Back / Brand */}
          <GlassGroup material="clear">
            <GlassGroupItem asChild aria-label="Back to UI catalog">
              <a href="/ui">
                <ArrowLeftIcon />
              </a>
            </GlassGroupItem>
          </GlassGroup>

          {/* Desktop Header Nav */}
          <GlassGroup material="tinted" className="hidden sm:inline-flex">
            {HEADER_LINKS.map((item, idx) => (
              <span key={item.href} className="inline-flex items-center">
                {idx > 0 && <GlassGroupSeparator />}
                <GlassGroupItem asChild>
                  <a href={item.href}>{item.label}</a>
                </GlassGroupItem>
              </span>
            ))}
          </GlassGroup>

          {/* Mobile Header Nav Dropdown */}
          <div className="inline-flex sm:hidden">
            <GlassDropdownMenu opening="grow">
              <GlassGroup material="tinted">
                <GlassDropdownMenuTrigger asChild>
                  <GlassGroupItem aria-label="Open navigation menu">
                    <MenuIcon />
                  </GlassGroupItem>
                </GlassDropdownMenuTrigger>
              </GlassGroup>

              <GlassDropdownMenuContent align="start">
                <GlassDropdownMenuGroup>
                  <GlassDropdownMenuLabel>Navigation</GlassDropdownMenuLabel>
                  {HEADER_LINKS.map((item, idx) => (
                    <GlassDropdownMenuLinkItem
                      key={item.href}
                      href={item.href}
                      index={idx}
                    >
                      {item.label}
                    </GlassDropdownMenuLinkItem>
                  ))}
                </GlassDropdownMenuGroup>
              </GlassDropdownMenuContent>
            </GlassDropdownMenu>
          </div>

          {/* Dark / Light Mode Toggle */}
          <GlassGroup
            material="tinted"
            className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
          >
            <GlassGroupItem
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
              <span>{isDark ? "Light" : "Dark"}</span>
            </GlassGroupItem>
          </GlassGroup>

          {/* Glass Components Menu */}
          <GlassDropdownMenu opening="grow">
            <GlassGroup material="tinted">
              <GlassDropdownMenuTrigger asChild>
                <GlassGroupItem aria-label="Browse glass components">
                  <EllipsisIcon />
                </GlassGroupItem>
              </GlassDropdownMenuTrigger>
            </GlassGroup>

            <GlassDropdownMenuContent align="end" className="min-w-56">
              <GlassDropdownMenuGroup>
                <GlassDropdownMenuLabel className="flex items-center gap-1.5">
                  Glass Suite
                </GlassDropdownMenuLabel>
                <div className="flex max-h-64 flex-col overflow-y-auto pr-0.5">
                  {GLASS_COMPONENTS.map((item, idx) => (
                    <GlassDropdownMenuLinkItem
                      key={item.href}
                      href={item.href}
                      index={idx}
                      className="h-9 text-sm"
                    >
                      {item.label}
                    </GlassDropdownMenuLinkItem>
                  ))}
                </div>
              </GlassDropdownMenuGroup>
            </GlassDropdownMenuContent>
          </GlassDropdownMenu>
        </GlassGroup>
      </div>

      {/* Clear + Text & Vertical Stack */}
      <div className="flex w-full flex-wrap items-center justify-center gap-10 border-t border-border/60 pt-6">
        <div className="flex flex-col items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
            Clear Glass + Text
          </span>
          <GlassGroup material="clear" size="lg">
            <GlassGroupText>Format</GlassGroupText>
            <GlassGroupSeparator />
            <GlassGroupItem aria-label="Bold">
              <BoldIcon />
            </GlassGroupItem>
            <GlassGroupItem aria-label="Italic">
              <ItalicIcon />
            </GlassGroupItem>
            <GlassGroupItem aria-label="Underline">
              <UnderlineIcon />
            </GlassGroupItem>
          </GlassGroup>
        </div>

        <div className="flex flex-col items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
            Vertical Stack
          </span>
          <GlassGroup orientation="vertical" material="clear">
            <GlassGroupItem>Archive</GlassGroupItem>
            <GlassGroupSeparator />
            <GlassGroupItem>Snooze</GlassGroupItem>
            <GlassGroupSeparator />
            <GlassGroupItem className="text-red-500">Delete</GlassGroupItem>
          </GlassGroup>
        </div>
      </div>
    </div>
  )
}
