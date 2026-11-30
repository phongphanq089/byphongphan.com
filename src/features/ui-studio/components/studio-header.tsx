/* eslint-disable react-hooks/set-state-in-effect */
import {
  BookOpenIcon,
  CheckIcon,
  CodeIcon,
  CornersOutIcon,
  DotsThreeVerticalIcon,
  MagnifyingGlassIcon,
  SidebarSimpleIcon,
  SquaresFourIcon,
  TerminalIcon,
  XIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { play } from "cuelume"
import { useEffect, useState } from "react"

import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuLinkItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from "@/registry/animated/glass-dropdown-menu"
import {
  GlassGroup,
  GlassGroupItem,
  GlassGroupSeparator,
} from "@/registry/animated/glass-group"
import { Button } from "@/registry/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/registry/ui/drawer"
import { cn } from "@/shared/lib/utils"
import {
  Kbd,
  ModeToggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui"
import { CodeBlockCommand } from "@/shared/ui/core/code-block"
import { openCommandMenu } from "@/widgets/command-menu/use-command-menu"
import { GitHubStarButton } from "@/widgets/profile-header"

import type { StudioItem } from "../model/types"
import { useStudioStore } from "../store/studio-store"

interface StudioHeaderProps {
  activeItem: StudioItem | null
}

const GLASS_SURFACE =
  "border border-black/10 bg-white/90 text-neutral-900 dark:border-white/12 dark:bg-neutral-900/95 dark:text-white"
const GLASS_SURFACE_ACTIVE =
  "border border-transparent bg-foreground text-background dark:bg-foreground dark:text-background"
const GLASS_ICON_ITEM = "size-8 px-0"
const GLASS_ICON_ITEM_ACTIVE =
  "bg-foreground text-background hover:opacity-90 dark:bg-foreground dark:text-background"
const GLASS_EMBEDDED_TRIGGER =
  "size-8 rounded-full border-0 bg-transparent text-current shadow-none hover:bg-transparent hover:opacity-75 dark:bg-transparent dark:hover:bg-transparent"

/**
 * Fixed, borderless floating studio header:
 * - Left: standalone `rounded-lg` Sidebar Toggle (`SidebarSimpleIcon`) + `All Items` shortcut
 * - Right: full action bar on `>= sm`, compact bar + DropdownMenu on `< sm`,
 *   with `Install` opening a centered max-width bottom `Drawer` across all viewports.
 */
export function StudioHeader({ activeItem }: StudioHeaderProps) {
  const sidebarOpen = useStudioStore((state) => state.sidebarOpen)
  const toggleSidebar = useStudioStore((state) => state.toggleSidebar)
  const panel = useStudioStore((state) => state.panel)
  const toggleDocs = useStudioStore((state) => state.toggleDocs)
  const toggleCode = useStudioStore((state) => state.toggleCode)
  const storedVariantId = useStudioStore((state) => state.activeVariantId)

  const [installOpen, setInstallOpen] = useState(false)

  // Close install drawer when active item changes
  useEffect(() => {
    setInstallOpen(false)
  }, [activeItem?.id])

  const hasDocs = activeItem !== null && activeItem.collection !== "blocks"
  const variants = activeItem?.variants ?? []
  const activeVariant =
    variants.find((variant) => variant.id === storedVariantId) ??
    variants[0] ??
    null

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex items-center justify-between gap-2 px-3 py-3 select-none sm:px-8 sm:py-3.5">
        {/* Top-left: Liquid Glass Sidebar Toggle + All Items */}
        <div className="pointer-events-auto flex items-center">
          <GlassGroup size="md" aria-label="Studio navigation">
            <GlassGroup material="tinted" className={GLASS_SURFACE}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <GlassGroupItem
                    aria-label="Toggle sidebar (Ctrl+B)"
                    aria-expanded={sidebarOpen}
                    onClick={() => {
                      play("tap", { emphasis: "subtle" })
                      toggleSidebar()
                    }}
                    className={cn(
                      GLASS_ICON_ITEM,
                      sidebarOpen && "text-foreground"
                    )}
                  >
                    <SidebarSimpleIcon
                      size={20}
                      weight="fill"
                      aria-hidden="true"
                    />
                  </GlassGroupItem>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-[11px]">
                  {sidebarOpen ? "Close sidebar" : "Open sidebar"}{" "}
                  <Kbd className="ml-1 font-mono text-[10px]">Ctrl+B</Kbd>
                </TooltipContent>
              </Tooltip>
            </GlassGroup>

            <GlassGroup
              material="tinted"
              className={!activeItem ? GLASS_SURFACE_ACTIVE : GLASS_SURFACE}
            >
              <GlassGroupItem asChild>
                <Link
                  to="/ui"
                  onClick={() => play("tap", { emphasis: "subtle" })}
                  aria-current={!activeItem ? "page" : undefined}
                >
                  <SquaresFourIcon size={16} aria-hidden="true" />
                  <span>All Items</span>
                </Link>
              </GlassGroupItem>
            </GlassGroup>
          </GlassGroup>
        </div>

        {/* Top-right: Liquid Glass floating action bar */}
        <div className="pointer-events-auto relative flex items-center">
          {/* Desktop / Tablet (`>= sm`): nested Liquid Glass clusters */}
          <GlassGroup
            size="md"
            aria-label="Studio actions"
            className="hidden sm:inline-flex"
          >
            {activeItem ? (
              <>
                <GlassGroup
                  material="tinted"
                  className={installOpen ? GLASS_SURFACE_ACTIVE : GLASS_SURFACE}
                >
                  <GlassGroupItem
                    aria-expanded={installOpen}
                    onClick={() => {
                      play("tap", { emphasis: "subtle" })
                      setInstallOpen(true)
                    }}
                  >
                    <TerminalIcon size={16} aria-hidden="true" />
                    <span>Install</span>
                  </GlassGroupItem>
                </GlassGroup>

                <GlassGroup material="tinted" className={GLASS_SURFACE}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <GlassGroupItem
                        onClick={() => {
                          play("tap", { emphasis: "subtle" })
                          openCommandMenu()
                        }}
                        aria-label="Search studio items"
                        className={GLASS_ICON_ITEM}
                      >
                        <MagnifyingGlassIcon size={17} aria-hidden="true" />
                      </GlassGroupItem>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-[11px]">
                      Search{" "}
                      <Kbd className="ml-1 font-mono text-[10px]">Ctrl+K</Kbd>
                    </TooltipContent>
                  </Tooltip>

                  <GlassGroupSeparator />

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <GlassGroupItem
                        asChild
                        aria-label="Fullscreen preview"
                        className={GLASS_ICON_ITEM}
                      >
                        <Link
                          to="/blocks-preview/$slug"
                          params={{ slug: activeItem.slug }}
                          search={
                            activeVariant
                              ? { variant: activeVariant.id }
                              : undefined
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => play("tap", { emphasis: "subtle" })}
                        >
                          <CornersOutIcon size={17} aria-hidden="true" />
                        </Link>
                      </GlassGroupItem>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-[11px]">
                      Fullscreen Preview
                    </TooltipContent>
                  </Tooltip>

                  {hasDocs ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <GlassGroupItem
                          onClick={() => {
                            play("tap", { emphasis: "subtle" })
                            toggleDocs()
                          }}
                          aria-label="Toggle documentation"
                          aria-pressed={panel === "docs"}
                          className={cn(
                            GLASS_ICON_ITEM,
                            panel === "docs" && GLASS_ICON_ITEM_ACTIVE
                          )}
                        >
                          <BookOpenIcon size={17} aria-hidden="true" />
                        </GlassGroupItem>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-[11px]">
                        Documentation{" "}
                        <Kbd className="ml-1 font-mono text-[10px]">F</Kbd>
                      </TooltipContent>
                    </Tooltip>
                  ) : null}

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <GlassGroupItem
                        onClick={() => {
                          play("tap", { emphasis: "subtle" })
                          toggleCode()
                        }}
                        aria-label="Toggle source code"
                        aria-pressed={panel === "code"}
                        className={cn(
                          GLASS_ICON_ITEM,
                          panel === "code" && GLASS_ICON_ITEM_ACTIVE
                        )}
                      >
                        <CodeIcon size={17} aria-hidden="true" />
                      </GlassGroupItem>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-[11px]">
                      Source Code{" "}
                      <Kbd className="ml-1 font-mono text-[10px]">C</Kbd>
                    </TooltipContent>
                  </Tooltip>
                </GlassGroup>

                <GlassGroup material="tinted" className={GLASS_SURFACE}>
                  <ModeToggle className={GLASS_EMBEDDED_TRIGGER} />
                </GlassGroup>
              </>
            ) : (
              <>
                <GlassGroup material="tinted" className={GLASS_SURFACE}>
                  <GlassGroupItem
                    onClick={() => {
                      play("tap", { emphasis: "subtle" })
                      openCommandMenu()
                    }}
                    aria-label="Open command palette"
                    className="gap-2 px-3 font-medium"
                  >
                    <MagnifyingGlassIcon size={15} aria-hidden="true" />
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
                </GlassGroup>
              </>
            )}
          </GlassGroup>

          {/* Mobile (`< sm`): compact Liquid Glass clusters + GlassDropdownMenu */}
          <GlassGroup
            size="md"
            aria-label="Studio actions"
            className="inline-flex sm:hidden"
          >
            <GlassGroup material="tinted" className={GLASS_SURFACE}>
              <GlassGroupItem
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  openCommandMenu()
                }}
                aria-label="Search studio items"
                className={GLASS_ICON_ITEM}
              >
                <MagnifyingGlassIcon size={17} aria-hidden="true" />
              </GlassGroupItem>

              <GlassGroupSeparator />

              {!activeItem ? (
                <>
                  <GitHubStarButton className={GLASS_EMBEDDED_TRIGGER} />
                  <GlassGroupSeparator />
                </>
              ) : null}

              <ModeToggle className={GLASS_EMBEDDED_TRIGGER} />
            </GlassGroup>

            {activeItem ? (
              <GlassDropdownMenu opening="grow">
                <GlassGroup material="tinted" className={GLASS_SURFACE}>
                  <GlassDropdownMenuTrigger asChild>
                    <GlassGroupItem
                      aria-label="Item actions"
                      onClick={() => play("tap", { emphasis: "subtle" })}
                      className={GLASS_ICON_ITEM}
                    >
                      <DotsThreeVerticalIcon
                        size={17}
                        weight="bold"
                        aria-hidden="true"
                      />
                    </GlassGroupItem>
                  </GlassDropdownMenuTrigger>
                </GlassGroup>

                <GlassDropdownMenuContent
                  align="end"
                  side="bottom"
                  sideOffset={8}
                  className="w-56"
                >
                  <GlassDropdownMenuItem
                    index={0}
                    onClick={() => {
                      play("tap", { emphasis: "subtle" })
                      setInstallOpen(true)
                    }}
                  >
                    <TerminalIcon size={16} aria-hidden="true" />
                    <span>Install command</span>
                  </GlassDropdownMenuItem>

                  {hasDocs ? (
                    <GlassDropdownMenuItem
                      index={1}
                      onClick={() => {
                        play("tap", { emphasis: "subtle" })
                        toggleDocs()
                      }}
                    >
                      <BookOpenIcon size={16} aria-hidden="true" />
                      <span>Documentation</span>
                      {panel === "docs" ? (
                        <CheckIcon
                          size={14}
                          className="ml-auto text-pp-secondary"
                          aria-hidden="true"
                        />
                      ) : null}
                    </GlassDropdownMenuItem>
                  ) : null}

                  <GlassDropdownMenuItem
                    index={2}
                    onClick={() => {
                      play("tap", { emphasis: "subtle" })
                      toggleCode()
                    }}
                  >
                    <CodeIcon size={16} aria-hidden="true" />
                    <span>Source Code</span>
                    {panel === "code" ? (
                      <CheckIcon
                        size={14}
                        className="ml-auto text-pp-secondary"
                        aria-hidden="true"
                      />
                    ) : null}
                  </GlassDropdownMenuItem>

                  <GlassDropdownMenuSeparator />

                  <GlassDropdownMenuLinkItem
                    index={3}
                    render={
                      <Link
                        to="/blocks-preview/$slug"
                        params={{ slug: activeItem.slug }}
                        search={
                          activeVariant
                            ? { variant: activeVariant.id }
                            : undefined
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play("tap", { emphasis: "subtle" })}
                      />
                    }
                  >
                    <CornersOutIcon size={16} aria-hidden="true" />
                    <span>Fullscreen Preview</span>
                  </GlassDropdownMenuLinkItem>
                </GlassDropdownMenuContent>
              </GlassDropdownMenu>
            ) : null}
          </GlassGroup>
        </div>
      </header>

      {/* Responsive centered max-width Drawer for Install command (desktop & mobile) */}
      {activeItem ? (
        <Drawer
          open={installOpen}
          onOpenChange={setInstallOpen}
          position="bottom"
        >
          <DrawerPopup
            showBar
            variant="inset"
            className="mx-auto max-h-[85dvh] w-full max-w-2xl rounded-t-3xl sm:rounded-2xl"
          >
            <DrawerHeader className="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-border/60 px-4 py-3 sm:px-5">
              <DrawerTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <TerminalIcon
                  size={18}
                  className="text-pp-primary"
                  aria-hidden="true"
                />
                <span>Install {activeItem.title}</span>
              </DrawerTitle>
              <DrawerClose
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Close"
                    className="size-9 rounded-lg"
                  />
                }
              >
                <XIcon size={18} aria-hidden="true" />
              </DrawerClose>
            </DrawerHeader>
            <DrawerPanel className="p-4 pb-8 sm:p-5 sm:pb-6">
              <p className="mb-3 text-xs text-muted-foreground">
                Run this command to install into your project:
              </p>
              <CodeBlockCommand name={activeItem.slug} />
            </DrawerPanel>
          </DrawerPopup>
        </Drawer>
      ) : null}
    </>
  )
}
