import { Link, useNavigate, useRouterState } from "@tanstack/react-router"
import { EllipsisIcon, MenuIcon, SearchIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { MusicPlayer, MusicToggleButton } from "@/features/music"
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuGroup,
  GlassDropdownMenuItem,
  GlassDropdownMenuLabel,
  GlassDropdownMenuLinkItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from "@/registry/animated/glass-dropdown-menu"
import {
  GlassGroup,
  GlassGroupItem,
  GlassGroupSeparator,
} from "@/registry/animated/glass-group"
import { HOME_TOC_ITEMS, MAIN_NAV_ITEMS, siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import { Kbd, Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/core"
import { ModeToggle } from "@/shared/ui/system/mode-toggle"
import { openCommandMenu } from "@/widgets/command-menu"

import { GitHubStarButton } from "./github-star-button"

const GLASS_SURFACE =
  "border border-black/10 bg-white/90 text-neutral-900 dark:border-white/12 dark:bg-neutral-900/95 dark:text-white"
const GLASS_SURFACE_ACTIVE =
  "bg-foreground text-background hover:opacity-90 dark:bg-foreground dark:text-background"
const GLASS_ICON_ITEM = "size-8 px-0"
const GLASS_EMBEDDED_TRIGGER =
  "size-8 rounded-full border-0 bg-transparent text-current shadow-none hover:bg-transparent hover:opacity-75 dark:bg-transparent dark:hover:bg-transparent"

const BottomMenu = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [musicOpen, setMusicOpen] = useState(false)

  const navigate = useNavigate()
  const currentPath = useRouterState({ select: (s) => s.location.pathname })

  // Close music player when clicking outside
  useEffect(() => {
    if (!musicOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMusicOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [musicOpen])

  const handleNavigateSection = (hashUrl: string) => {
    if (currentPath === "/") {
      document
        .querySelector(hashUrl)
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    void navigate({ to: "/" }).then(() => {
      window.setTimeout(() => {
        document
          .querySelector(hashUrl)
          ?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 120)
    })
  }

  return (
    <div ref={containerRef} className="relative flex flex-col items-center">
      {/* Music Player Popover */}
      <AnimatePresence>
        {musicOpen && (
          <motion.div
            key="music-popover"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-[76px] left-1/2 z-50 max-w-[calc(100vw-24px)] -translate-x-1/2 overflow-hidden rounded-3xl border border-black/10 bg-white/95 shadow-[0_16px_48px_rgba(0,0,0,0.2)] backdrop-blur-2xl lg:absolute lg:bottom-[54px] lg:max-w-none dark:border-white/12 dark:bg-neutral-900/95 dark:shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
          >
            <MusicPlayer onClose={() => setMusicOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop (`>= lg`): Studio-header style Liquid Glass clusters (no Home Sections) */}
      <GlassGroup
        size="md"
        aria-label="Site navigation dock"
        className="hidden gap-1 lg:inline-flex"
      >
        <>
          <GlassGroup material="tinted" className={GLASS_SURFACE}>
            {MAIN_NAV_ITEMS.map((item, idx) => {
              const isActive =
                item.link === "/"
                  ? currentPath === "/"
                  : currentPath.startsWith(item.link)
              return (
                <span key={item.link} className="inline-flex items-center">
                  {idx > 0 && <GlassGroupSeparator />}
                  <GlassGroupItem
                    asChild
                    className={cn(isActive && GLASS_SURFACE_ACTIVE)}
                  >
                    <Link
                      to={item.link}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.title}
                    </Link>
                  </GlassGroupItem>
                </span>
              )
            })}
          </GlassGroup>

          <GlassGroup material="tinted" className={GLASS_SURFACE}>
            <GlassGroupItem
              onClick={() => {
                setMusicOpen(false)
                openCommandMenu()
              }}
              aria-label="Open command palette"
              className="gap-2 px-3 font-medium"
            >
              <SearchIcon className="size-3.5" aria-hidden="true" />
              <span className="flex items-center gap-1">
                <Kbd className="h-4.5 min-w-4.5 border-0 bg-current/10 px-1 font-mono text-[10px] text-current shadow-none">
                  Ctrl
                </Kbd>
                <Kbd className="h-4.5 min-w-4.5 border-0 bg-current/10 px-1 font-mono text-[10px] text-current shadow-none">
                  K
                </Kbd>
              </span>
            </GlassGroupItem>
          </GlassGroup>

          <GlassGroup material="tinted" className={GLASS_SURFACE}>
            <GitHubStarButton className={GLASS_EMBEDDED_TRIGGER} />
            <GlassGroupSeparator />
            <ModeToggle className={GLASS_EMBEDDED_TRIGGER} />
            <GlassGroupSeparator />
            <MusicToggleButton
              active={musicOpen}
              onClick={() => setMusicOpen((prev) => !prev)}
              className="h-8 px-2.5"
            />
          </GlassGroup>
        </>
      </GlassGroup>

      {/* Mobile / Tablet (`< lg`): Studio-header style + Home Sections menu */}
      <GlassGroup
        size="md"
        aria-label="Mobile navigation dock"
        className="inline-flex gap-1 lg:hidden"
      >
        <>
          {/* Navigation Dropdown */}
          <GlassDropdownMenu>
            <GlassGroup material="tinted" className={GLASS_SURFACE}>
              <GlassDropdownMenuTrigger asChild>
                <GlassGroupItem
                  aria-label="Open navigation menu"
                  className={GLASS_ICON_ITEM}
                >
                  <MenuIcon aria-hidden="true" />
                </GlassGroupItem>
              </GlassDropdownMenuTrigger>
            </GlassGroup>

            <GlassDropdownMenuContent
              align="start"
              side="top"
              sideOffset={10}
              className="min-w-52"
            >
              <GlassDropdownMenuGroup>
                <GlassDropdownMenuLabel>Navigation</GlassDropdownMenuLabel>
                {MAIN_NAV_ITEMS.map((item, idx) => (
                  <GlassDropdownMenuLinkItem
                    key={item.link}
                    index={idx}
                    render={<Link to={item.link} />}
                    className="h-9 text-sm"
                  >
                    {item.title}
                  </GlassDropdownMenuLinkItem>
                ))}
              </GlassDropdownMenuGroup>
            </GlassDropdownMenuContent>
          </GlassDropdownMenu>

          {/* Search + Theme + Music */}
          <GlassGroup material="tinted" className={GLASS_SURFACE}>
            <Tooltip>
              <TooltipTrigger asChild>
                <GlassGroupItem
                  aria-label="Search commands"
                  onClick={() => {
                    setMusicOpen(false)
                    openCommandMenu()
                  }}
                  className={GLASS_ICON_ITEM}
                >
                  <SearchIcon aria-hidden="true" />
                </GlassGroupItem>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={8}>
                Search <Kbd>⌘K</Kbd>
              </TooltipContent>
            </Tooltip>

            <GlassGroupSeparator />

            <ModeToggle className={GLASS_EMBEDDED_TRIGGER} />

            <GlassGroupSeparator />

            <MusicToggleButton
              active={musicOpen}
              onClick={() => setMusicOpen((prev) => !prev)}
              className="h-8 px-2.5"
            />
          </GlassGroup>

          {/* Home Sections Menu (visible only on < lg when ScrollRail is hidden) */}
          <GlassDropdownMenu>
            <GlassGroup material="tinted" className={GLASS_SURFACE}>
              <GlassDropdownMenuTrigger asChild>
                <GlassGroupItem
                  aria-label="Homepage sections"
                  className={GLASS_ICON_ITEM}
                >
                  <EllipsisIcon aria-hidden="true" />
                </GlassGroupItem>
              </GlassDropdownMenuTrigger>
            </GlassGroup>

            <GlassDropdownMenuContent
              align="end"
              side="top"
              sideOffset={10}
              className="min-w-56"
            >
              <GlassDropdownMenuGroup>
                <GlassDropdownMenuLabel>Home Sections</GlassDropdownMenuLabel>
                <div className="flex max-h-64 flex-col overflow-y-auto pr-0.5">
                  {HOME_TOC_ITEMS.map((section, idx) => (
                    <GlassDropdownMenuItem
                      key={section.url}
                      index={idx}
                      onClick={() => handleNavigateSection(section.url)}
                      className="h-9 text-sm"
                    >
                      {section.title}
                    </GlassDropdownMenuItem>
                  ))}
                </div>
                <GlassDropdownMenuSeparator />
                <GlassDropdownMenuLinkItem
                  index={HOME_TOC_ITEMS.length}
                  href={siteConfig.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 text-sm"
                >
                  GitHub Repository
                </GlassDropdownMenuLinkItem>
              </GlassDropdownMenuGroup>
            </GlassDropdownMenuContent>
          </GlassDropdownMenu>
        </>
      </GlassGroup>
    </div>
  )
}

export default BottomMenu
