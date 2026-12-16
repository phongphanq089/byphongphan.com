import {
  ArticleIcon,
  BookmarksIcon,
  CpuIcon,
  DotsThreeIcon,
  GithubLogoIcon,
  HouseIcon,
  ListIcon,
  MagnifyingGlassIcon,
  MusicNotesIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"
import { Link, useNavigate, useRouterState } from "@tanstack/react-router"
import {
  AnimatePresence,
  motion,
  type MotionStyle,
  type MotionValue,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"
import React, { useCallback, useEffect, useRef, useState } from "react"

import { MusicPlayer } from "@/features/music"
import { HOME_TOC_ITEMS, MAIN_NAV_ITEMS, siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import { useTheme } from "@/shared/providers/theme-provider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/core/dropdown-menu"
import { Kbd } from "@/shared/ui/core/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"
import { ThemeContrastIcon } from "@/shared/ui/system/mode-toggle"
import { openCommandMenu } from "@/widgets/command-menu"

const DEFAULT_SIZE_SPRING = { mass: 0.1, stiffness: 170, damping: 14 }
const DEFAULT_HIGHLIGHT_SPRING = { mass: 0.22, stiffness: 200, damping: 20 }
const DEFAULT_VISIBILITY_SPRING = { mass: 1, stiffness: 200, damping: 25 }

const BASE_SIZE = 42
const MAX_SIZE = 68
const MOBILE_BASE_SIZE = 38
const MOBILE_MAX_SIZE = 48
const INFLUENCE = 130
const DOCK_GAP = 10
const MOBILE_DOCK_GAP = 8
const DOCK_HEIGHT = 38
const MOBILE_DOCK_HEIGHT = 34
const DOCK_PADDING = 8
const DOCK_RADIUS = 16
const ITEM_RADIUS = 12
const ICON_SCALE = 0.5
const JELLY = 0.08
const TAP_SCALE = 0.88

interface DockAction {
  id: string
  label: string
  shortcut?: string
  icon: React.ReactNode
  active?: boolean
  onClick?: (e?: React.MouseEvent<HTMLButtonElement>) => void
  /** Optional wrapper (e.g. DropdownMenuTrigger) for menu-opening dock tiles */
  wrapTrigger?: (trigger: React.ReactElement) => React.ReactNode
}

function getNavIcon(id: string) {
  switch (id) {
    case "home":
      return <HouseIcon className="size-full" weight="duotone" />
    case "ui":
      return <SquaresFourIcon className="size-full" weight="duotone" />
    case "mcp":
      return <CpuIcon className="size-full" weight="duotone" />
    case "blog":
      return <ArticleIcon className="size-full" weight="duotone" />
    case "resources":
      return <BookmarksIcon className="size-full" weight="duotone" />
    default:
      return <HouseIcon className="size-full" weight="duotone" />
  }
}

/**
 * Magnifying macOS-style Dock (`CoDesign-Spa27/skecher-ui/dock`):
 * - Short base tray with `items-end` so squircle tiles protrude cleanly
 * - Shared sliding highlight (`z-20`) sitting above tile bg (no z-index) and below icon (`z-30`)
 * - Cursor-proximity magnification + subtle jelly velocity squish
 */
function MagnifyingDock({
  items,
  ariaLabel,
  baseSize = BASE_SIZE,
  maxSize = MAX_SIZE,
  gap = DOCK_GAP,
  height = DOCK_HEIGHT,
  className,
}: {
  items: readonly DockAction[]
  ariaLabel: string
  baseSize?: number
  maxSize?: number
  gap?: number
  height?: number
  className?: string
}) {
  const reduceMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const activeRef = useRef<HTMLElement | null>(null)

  const mouseX = useMotionValue(Infinity)
  const targetX = useMotionValue(0)
  const targetY = useMotionValue(0)
  const targetW = useMotionValue(baseSize)
  const targetH = useMotionValue(baseSize)
  const targetOpacity = useMotionValue(0)

  const xSpring = useSpring(targetX, DEFAULT_HIGHLIGHT_SPRING)
  const ySpring = useSpring(targetY, DEFAULT_HIGHLIGHT_SPRING)
  const wSpring = useSpring(targetW, DEFAULT_HIGHLIGHT_SPRING)
  const hSpring = useSpring(targetH, DEFAULT_HIGHLIGHT_SPRING)
  const opacitySpring = useSpring(targetOpacity, DEFAULT_VISIBILITY_SPRING)

  const x = reduceMotion ? targetX : xSpring
  const y = reduceMotion ? targetY : ySpring
  const width = reduceMotion ? targetW : wSpring
  const heightVal = reduceMotion ? targetH : hSpring
  const opacity = reduceMotion ? targetOpacity : opacitySpring

  useAnimationFrame(() => {
    const el = activeRef.current
    const container = containerRef.current
    if (!el || !container) {
      targetOpacity.set(0)
      return
    }
    const cRect = container.getBoundingClientRect()
    const eRect = el.getBoundingClientRect()
    targetX.set(eRect.left - cRect.left)
    targetY.set(eRect.top - cRect.top)
    targetW.set(eRect.width)
    targetH.set(eRect.height)
    targetOpacity.set(1)
  })

  const handleActivate = useCallback((el: HTMLElement | null) => {
    activeRef.current = el
  }, [])

  return (
    <nav
      ref={containerRef}
      aria-label={ariaLabel}
      style={{
        gap,
        height,
        padding: DOCK_PADDING,
        borderRadius: DOCK_RADIUS,
      }}
      className={cn(
        "relative flex items-end border border-border/60 bg-neutral-100/95 shadow-lg dark:border-white/[0.06] dark:bg-neutral-900/95",
        className
      )}
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => {
        mouseX.set(Infinity)
        activeRef.current = null
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(eventTargetToNode(e.relatedTarget))) {
          activeRef.current = null
        }
      }}
    >
      {/* Shared sliding highlight: z-20 sits above tile bg (auto) and below icon (z-30) */}
      <motion.div
        aria-hidden="true"
        style={{
          x,
          y,
          width,
          height: heightVal,
          opacity,
          borderRadius: ITEM_RADIUS,
        }}
        className="pointer-events-none absolute top-0 left-0 z-20 bg-neutral-300 shadow-lg shadow-black/20 dark:bg-neutral-700"
      />

      {items.map((item) => (
        <DockTile
          key={item.id}
          item={item}
          mouseX={mouseX}
          baseSize={baseSize}
          maxSize={maxSize}
          onActivate={handleActivate}
        />
      ))}
    </nav>
  )
}

function eventTargetToNode(target: EventTarget | null): Node | null {
  return target instanceof Node ? target : null
}

function DockTile({
  item,
  mouseX,
  baseSize,
  maxSize,
  onActivate,
}: {
  item: DockAction
  mouseX: MotionValue<number>
  baseSize: number
  maxSize: number
  onActivate: (el: HTMLElement | null) => void
}) {
  const ref = useRef<HTMLButtonElement | null>(null)
  const reduceMotion = useReducedMotion()
  const restingSize = useMotionValue(baseSize)
  const expandedSize = useMotionValue(maxSize)
  const influenceDistance = useMotionValue(INFLUENCE)

  useEffect(() => {
    restingSize.set(baseSize)
    expandedSize.set(maxSize)
  }, [baseSize, expandedSize, maxSize, restingSize])

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect()
    if (!bounds) return Infinity
    return val - (bounds.x + bounds.width / 2)
  })

  const targetSize = useTransform(
    [distance, restingSize, expandedSize, influenceDistance],
    ([latestDistance, latestBase, latestMax, latestInf]: number[]) => {
      const proximity = 1 - Math.min(Math.abs(latestDistance) / latestInf, 1)
      return latestBase + (latestMax - latestBase) * proximity
    }
  )

  const size = useSpring(
    reduceMotion ? restingSize : targetSize,
    DEFAULT_SIZE_SPRING
  )

  const sizeVelocity = useVelocity(size)
  const iconScaleX = useTransform(
    sizeVelocity,
    [-500, 0, 500],
    reduceMotion ? [1, 1, 1] : [1 - JELLY, 1, 1 + JELLY]
  )
  const iconScaleY = useTransform(
    sizeVelocity,
    [-500, 0, 500],
    reduceMotion ? [1, 1, 1] : [1 + JELLY * 0.75, 1, 1 - JELLY * 0.5]
  )

  const tileStyle: MotionStyle = {
    width: size,
    height: size,
    borderRadius: ITEM_RADIUS,
  }

  // Note: NO z-index on the button itself so it does not create a stacking context
  // trapping the z-30 icon below the z-20 shared highlight.
  const buttonEl = (
    <motion.button
      ref={ref}
      type="button"
      style={tileStyle}
      onClick={item.onClick}
      onHoverStart={() => onActivate(ref.current)}
      onFocus={() => onActivate(ref.current)}
      whileTap={reduceMotion ? undefined : { scale: TAP_SCALE }}
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      className="group relative grid shrink-0 cursor-pointer place-items-center bg-neutral-200 text-neutral-700 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-neutral-800 dark:text-zinc-200"
    >
      <motion.span
        style={{
          scaleX: iconScaleX,
          scaleY: iconScaleY,
          transformOrigin: "center",
          width: `${ICON_SCALE * 100}%`,
          height: `${ICON_SCALE * 100}%`,
        }}
        className="pointer-events-none z-30 flex items-center justify-center"
      >
        {item.icon}
      </motion.span>

      {item.active ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1.5 z-30 size-1 rounded-full bg-foreground"
        />
      ) : null}
    </motion.button>
  )

  if (item.wrapTrigger) {
    return <>{item.wrapTrigger(buttonEl)}</>
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{buttonEl}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={10} className="text-[11px]">
        <span>{item.label}</span>
        {item.shortcut ? (
          <Kbd className="ml-1.5 font-mono text-[10px]">{item.shortcut}</Kbd>
        ) : null}
      </TooltipContent>
    </Tooltip>
  )
}

const BottomMenu = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [musicOpen, setMusicOpen] = useState(false)
  const { isDark, resolvedTheme, setTheme } = useTheme()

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

  const utilityItems: DockAction[] = [
    {
      id: "search",
      label: "Search",
      shortcut: "Ctrl+K",
      icon: <MagnifyingGlassIcon className="size-full" weight="duotone" />,
      onClick: () => {
        setMusicOpen(false)
        openCommandMenu()
      },
    },
    {
      id: "github",
      label: "GitHub",
      icon: <GithubLogoIcon className="size-full" weight="duotone" />,
      onClick: () => {
        window.open(siteConfig.repoUrl, "_blank", "noopener,noreferrer")
      },
    },
    {
      id: "theme",
      label: isDark ? "Light mode" : "Dark mode",
      shortcut: "D",
      icon: <ThemeContrastIcon isDark={isDark} className="size-full" />,
      onClick: (e) =>
        setTheme(resolvedTheme === "dark" ? "light" : "dark", {
          trigger: e?.currentTarget,
          from: "bottom",
        }),
    },
    {
      id: "music",
      label: "Music",
      active: musicOpen,
      icon: <MusicNotesIcon className="size-full" weight="duotone" />,
      onClick: () => setMusicOpen((prev) => !prev),
    },
  ]

  const desktopDockItems: DockAction[] = [
    ...MAIN_NAV_ITEMS.map((item) => {
      const isActive =
        item.link === "/"
          ? currentPath === "/"
          : currentPath.startsWith(item.link)
      return {
        id: item.id,
        label: item.title,
        active: isActive,
        icon: getNavIcon(item.id),
        onClick: () => {
          setMusicOpen(false)
          void navigate({ to: item.link })
        },
      }
    }),
    ...utilityItems,
  ]

  const mobileDockItems: DockAction[] = [
    {
      id: "mobile-nav",
      label: "Navigation",
      icon: <ListIcon className="size-full" weight="duotone" />,
      wrapTrigger: (triggerEl) => (
        <DropdownMenu>
          <DropdownMenuTrigger render={triggerEl} />
          <DropdownMenuContent
            align="start"
            side="top"
            sideOffset={12}
            className="min-w-52"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>Navigation</DropdownMenuLabel>
              {MAIN_NAV_ITEMS.map((item) => {
                const isActive =
                  item.link === "/"
                    ? currentPath === "/"
                    : currentPath.startsWith(item.link)
                return (
                  <DropdownMenuItem
                    key={item.link}
                    render={<Link to={item.link} />}
                    className={cn("h-9 text-sm", isActive && "font-semibold")}
                  >
                    {item.title}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
    // Keep Search, GitHub, Theme, Music visible on mobile
    ...utilityItems,
    {
      id: "mobile-sections",
      label: "Home Sections",
      icon: <DotsThreeIcon className="size-full" weight="bold" />,
      wrapTrigger: (triggerEl) => (
        <DropdownMenu>
          <DropdownMenuTrigger render={triggerEl} />
          <DropdownMenuContent
            align="end"
            side="top"
            sideOffset={12}
            className="min-w-56"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>Home Sections</DropdownMenuLabel>
              <div className="no-scrollbar flex max-h-64 flex-col overflow-y-auto pr-0.5">
                {HOME_TOC_ITEMS.map((section) => (
                  <DropdownMenuItem
                    key={section.url}
                    onClick={() => handleNavigateSection(section.url)}
                    className="h-9 text-sm"
                  >
                    {section.title}
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={
                  <a
                    href={siteConfig.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                className="h-9 text-sm"
              >
                GitHub Repository
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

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
            className="fixed bottom-[76px] left-1/2 z-50 max-w-[calc(100vw-24px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-border/80 bg-popover shadow-2xl lg:absolute lg:bottom-[68px] lg:max-w-none"
          >
            <MusicPlayer onClose={() => setMusicOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop (`>= lg`) */}
      <MagnifyingDock
        items={desktopDockItems}
        ariaLabel="Site navigation dock"
        className="hidden lg:inline-flex"
      />

      {/* Mobile / Tablet (`< lg`): Same squircle dock style with compact items */}
      <MagnifyingDock
        items={mobileDockItems}
        ariaLabel="Mobile navigation dock"
        baseSize={MOBILE_BASE_SIZE}
        maxSize={MOBILE_MAX_SIZE}
        gap={MOBILE_DOCK_GAP}
        height={MOBILE_DOCK_HEIGHT}
        className="inline-flex lg:hidden"
      />
    </div>
  )
}

export default BottomMenu
