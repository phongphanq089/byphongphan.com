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
import { useState } from "react"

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
import { cn } from "@/shared/lib/utils"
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
  const [activeLink, setActiveLink] = useState("Home")

  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-8 p-6">
      {/* Nested Action Toolbar */}
      <div className="flex w-full flex-col items-center gap-2.5">
        <span className="font-mono text-[11px] font-medium text-white/80 uppercase drop-shadow-xs">
          Nested Action Toolbar
        </span>
        <div className="relative flex w-full items-center justify-center py-4">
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
            <GlassGroup material="clear" className="hidden sm:inline-flex">
              {HEADER_LINKS.map((item) => {
                const isActive = activeLink === item.label
                return (
                  <GlassGroupItem
                    key={item.href}
                    asChild
                    className={cn(
                      isActive &&
                        "bg-black/8 text-neutral-900 dark:bg-white/15 dark:text-white"
                    )}
                  >
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault()
                        setActiveLink(item.label)
                      }}
                    >
                      {item.label}
                    </a>
                  </GlassGroupItem>
                )
              })}
            </GlassGroup>

            {/* Mobile Header Nav Dropdown */}
            <div className="inline-flex sm:hidden">
              <GlassDropdownMenu>
                <GlassGroup material="clear">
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
            <GlassGroup material="clear">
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
            <GlassDropdownMenu>
              <GlassGroup material="clear">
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
      </div>

      {/* Clear + Text & Vertical Stack */}
      <div className="flex w-full flex-wrap items-center justify-center gap-10 border-t border-white/15 pt-6">
        <div className="flex flex-col items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium text-white/80 uppercase drop-shadow-xs">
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
          <span className="font-mono text-[11px] font-medium text-white/80 uppercase drop-shadow-xs">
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
