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
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"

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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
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
import { StudioPropsCustomizer } from "./studio-props-customizer"

interface StudioHeaderProps {
  activeItem: StudioItem | null
}

const HEADER_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
  mass: 0.7,
}

const PILL_TRACK =
  "flex items-center gap-1.5 rounded-lg border border-black/[0.035] bg-background p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.98)] backdrop-blur-md dark:border-white/[0.055] dark:bg-background dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"

const PILL_ITEM_BASE =
  "relative flex h-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md text-[#161618] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:text-[#F3F3F4]"

const PILL_ITEM_IDLE =
  "bg-muted border dark:border-white/[0.055] dark:bg-[#202023]  dark:shadow-[0_3px_9px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.035),inset_0_2px_0_rgba(255,255,255,0.15)]"

const PILL_ITEM_ACTIVE =
  "bg-muted border dark:border-white/[0.055]  shadow-[0_7px_18px_rgba(32,32,36,0.14),0_1px_2px_rgba(32,32,36,0.08),inset_0_2px_0_rgba(255,255,255,0.98)] dark:bg-[#29292C] dark:shadow-[0_7px_18px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.06),inset_0_2px_0_rgba(255,255,255,0.18)]"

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
  const customizerValues = useStudioStore((state) => state.customizerValues)
  const setCustomizerValue = useStudioStore((state) => state.setCustomizerValue)
  const resetCustomizer = useStudioStore((state) => state.resetCustomizer)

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
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-3 py-3 select-none sm:top-3 sm:px-8 sm:py-3.5">
        {/* Top-left: Sidebar Toggle + All Items */}
        <div className="pointer-events-auto flex items-center">
          <div aria-label="Studio navigation" className={PILL_TRACK}>
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.button
                  layout
                  type="button"
                  aria-label="Toggle sidebar (Ctrl+B)"
                  aria-expanded={sidebarOpen}
                  whileHover={sidebarOpen ? undefined : { scale: 1.045 }}
                  whileTap={{ scale: 0.94 }}
                  transition={HEADER_SPRING}
                  onClick={() => {
                    play("tap", { emphasis: "subtle" })
                    toggleSidebar()
                  }}
                  className={cn(
                    PILL_ITEM_BASE,
                    "w-9",
                    sidebarOpen ? PILL_ITEM_ACTIVE : PILL_ITEM_IDLE
                  )}
                >
                  <SidebarSimpleIcon
                    size={18}
                    weight="fill"
                    aria-hidden="true"
                  />
                </motion.button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-[11px]">
                {sidebarOpen ? "Close sidebar" : "Open sidebar"}{" "}
                <Kbd className="ml-1 font-mono text-[10px]">Ctrl+B</Kbd>
              </TooltipContent>
            </Tooltip>

            <Link
              to="/ui"
              onClick={() => play("tap", { emphasis: "subtle" })}
              aria-current={!activeItem ? "page" : undefined}
              className={cn(
                PILL_ITEM_BASE,
                "gap-1.5 px-3 text-xs font-semibold transition-transform hover:scale-[1.045] active:scale-[0.94]",
                !activeItem ? PILL_ITEM_ACTIVE : PILL_ITEM_IDLE
              )}
            >
              <SquaresFourIcon size={16} aria-hidden="true" />
              <span>All Items</span>
            </Link>
          </div>
        </div>

        {/* Top-right: Tactile pill-in-pill action bar */}
        <div className="pointer-events-auto relative flex items-center">
          {/* Desktop / Tablet (`>= sm`): expanding pill track */}
          <motion.div
            layout
            transition={HEADER_SPRING}
            aria-label="Studio actions"
            className={cn(PILL_TRACK, "hidden sm:flex")}
          >
            {activeItem?.controls && activeItem.controls.length > 0 ? (
              <StudioPropsCustomizer
                controls={activeItem.controls}
                settingsConfig={activeItem.settingsConfig}
                values={customizerValues}
                onChange={setCustomizerValue}
                onReset={resetCustomizer}
                side="bottom"
                align="end"
              />
            ) : null}

            {activeItem ? (
              <>
                <motion.button
                  layout
                  type="button"
                  aria-expanded={installOpen}
                  whileHover={installOpen ? undefined : { scale: 1.045 }}
                  whileTap={{ scale: 0.94 }}
                  transition={HEADER_SPRING}
                  onClick={() => {
                    play("tap", { emphasis: "subtle" })
                    setInstallOpen(true)
                  }}
                  className={cn(
                    PILL_ITEM_BASE,
                    "gap-1.5 px-3 text-xs font-semibold",
                    installOpen ? PILL_ITEM_ACTIVE : PILL_ITEM_IDLE
                  )}
                >
                  <TerminalIcon size={15} aria-hidden="true" />
                  <span>Install</span>
                </motion.button>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <motion.button
                      layout
                      type="button"
                      whileHover={{ scale: 1.045 }}
                      whileTap={{ scale: 0.94 }}
                      transition={HEADER_SPRING}
                      onClick={() => {
                        play("tap", { emphasis: "subtle" })
                        openCommandMenu()
                      }}
                      aria-label="Search studio items"
                      className={cn(PILL_ITEM_BASE, "w-9", PILL_ITEM_IDLE)}
                    >
                      <MagnifyingGlassIcon size={16} aria-hidden="true" />
                    </motion.button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-[11px]">
                    Search{" "}
                    <Kbd className="ml-1 font-mono text-[10px]">Ctrl+K</Kbd>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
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
                      aria-label="Fullscreen preview"
                      className={cn(
                        PILL_ITEM_BASE,
                        "w-9 transition-transform hover:scale-[1.045] active:scale-[0.94]",
                        PILL_ITEM_IDLE
                      )}
                    >
                      <CornersOutIcon size={16} aria-hidden="true" />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-[11px]">
                    Fullscreen Preview
                  </TooltipContent>
                </Tooltip>

                {hasDocs ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <motion.button
                        layout
                        type="button"
                        onClick={() => {
                          play("tap", { emphasis: "subtle" })
                          toggleDocs()
                        }}
                        aria-label="Toggle documentation"
                        aria-pressed={panel === "docs"}
                        whileHover={
                          panel === "docs" ? undefined : { scale: 1.045 }
                        }
                        whileTap={{ scale: 0.94 }}
                        transition={HEADER_SPRING}
                        className={cn(
                          PILL_ITEM_BASE,
                          "justify-start pl-2.5",
                          panel === "docs"
                            ? cn("gap-1.5 pr-3.5", PILL_ITEM_ACTIVE)
                            : cn("w-9", PILL_ITEM_IDLE)
                        )}
                      >
                        <BookOpenIcon size={16} aria-hidden="true" />
                        <AnimatePresence initial={false}>
                          {panel === "docs" && (
                            <motion.span
                              layout
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -6 }}
                              transition={HEADER_SPRING}
                              className="text-xs font-semibold whitespace-nowrap"
                            >
                              Docs
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-[11px]">
                      Documentation{" "}
                      <Kbd className="ml-1 font-mono text-[10px]">F</Kbd>
                    </TooltipContent>
                  </Tooltip>
                ) : null}

                <Tooltip>
                  <TooltipTrigger asChild>
                    <motion.button
                      layout
                      type="button"
                      onClick={() => {
                        play("tap", { emphasis: "subtle" })
                        toggleCode()
                      }}
                      aria-label="Toggle source code"
                      aria-pressed={panel === "code"}
                      whileHover={
                        panel === "code" ? undefined : { scale: 1.045 }
                      }
                      whileTap={{ scale: 0.94 }}
                      transition={HEADER_SPRING}
                      className={cn(
                        PILL_ITEM_BASE,
                        "justify-start pl-2.5",
                        panel === "code"
                          ? cn("gap-1.5 pr-3.5", PILL_ITEM_ACTIVE)
                          : cn("w-9", PILL_ITEM_IDLE)
                      )}
                    >
                      <CodeIcon size={16} aria-hidden="true" />
                      <AnimatePresence initial={false}>
                        {panel === "code" && (
                          <motion.span
                            layout
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -6 }}
                            transition={HEADER_SPRING}
                            className="text-xs font-semibold whitespace-nowrap"
                          >
                            Code
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-[11px]">
                    Source Code{" "}
                    <Kbd className="ml-1 font-mono text-[10px]">C</Kbd>
                  </TooltipContent>
                </Tooltip>

                <ModeToggle
                  className={cn(PILL_ITEM_BASE, "size-9", PILL_ITEM_IDLE)}
                />
              </>
            ) : (
              <>
                <motion.button
                  layout
                  type="button"
                  whileHover={{ scale: 1.045 }}
                  whileTap={{ scale: 0.94 }}
                  transition={HEADER_SPRING}
                  onClick={() => {
                    play("tap", { emphasis: "subtle" })
                    openCommandMenu()
                  }}
                  aria-label="Open command palette"
                  className={cn(
                    PILL_ITEM_BASE,
                    "gap-2 px-3 text-xs font-medium",
                    PILL_ITEM_IDLE
                  )}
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
                </motion.button>

                <GitHubStarButton
                  className={cn(PILL_ITEM_BASE, "size-9", PILL_ITEM_IDLE)}
                />
                <ModeToggle
                  className={cn(PILL_ITEM_BASE, "size-9", PILL_ITEM_IDLE)}
                />
              </>
            )}
          </motion.div>

          {/* Mobile (`< sm`): compact tactile pills + standard DropdownMenu */}
          <div
            aria-label="Studio actions"
            className={cn(PILL_TRACK, "flex sm:hidden")}
          >
            {activeItem?.controls && activeItem.controls.length > 0 ? (
              <StudioPropsCustomizer
                controls={activeItem.controls}
                settingsConfig={activeItem.settingsConfig}
                values={customizerValues}
                onChange={setCustomizerValue}
                onReset={resetCustomizer}
                side="bottom"
                align="end"
              />
            ) : null}

            <button
              type="button"
              onClick={() => {
                play("tap", { emphasis: "subtle" })
                openCommandMenu()
              }}
              aria-label="Search studio items"
              className={cn(PILL_ITEM_BASE, "w-9", PILL_ITEM_IDLE)}
            >
              <MagnifyingGlassIcon size={16} aria-hidden="true" />
            </button>

            {!activeItem ? (
              <GitHubStarButton
                className={cn(PILL_ITEM_BASE, "size-9", PILL_ITEM_IDLE)}
              />
            ) : null}

            <ModeToggle
              className={cn(PILL_ITEM_BASE, "size-9", PILL_ITEM_IDLE)}
            />

            {activeItem ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Item actions"
                      onClick={() => play("tap", { emphasis: "subtle" })}
                      className={cn(PILL_ITEM_BASE, "w-9", PILL_ITEM_IDLE)}
                    />
                  }
                >
                  <DotsThreeVerticalIcon
                    size={16}
                    weight="bold"
                    aria-hidden="true"
                  />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  side="bottom"
                  sideOffset={8}
                  className="w-56"
                >
                  <DropdownMenuItem
                    onClick={() => {
                      play("tap", { emphasis: "subtle" })
                      setInstallOpen(true)
                    }}
                  >
                    <TerminalIcon size={16} aria-hidden="true" />
                    <span>Install command</span>
                  </DropdownMenuItem>

                  {hasDocs ? (
                    <DropdownMenuItem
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
                    </DropdownMenuItem>
                  ) : null}

                  <DropdownMenuItem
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
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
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
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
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
