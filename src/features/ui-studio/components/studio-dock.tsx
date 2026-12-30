import {
  BookOpenIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  CodeIcon,
  CornersOutIcon,
  DotsThreeVerticalIcon,
  EyeIcon,
  TerminalIcon,
} from "@phosphor-icons/react"
import { Link, useNavigate } from "@tanstack/react-router"
import { play } from "cuelume"
import { useMemo, useRef, useState } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"
import { cn } from "@/shared/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/core/dropdown-menu"
import { Kbd } from "@/shared/ui/core/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

import type { StudioItem } from "../model/types"
import {
  getStudioAdjacentItems,
  getStudioItemHref,
} from "../model/unified-registry.adapter"
import { useStudioStore } from "../store/studio-store"
import { DockActionPill, dockPillClassName } from "./studio-dock-pill"
import { StudioInstallPopover } from "./studio-install-popover"
import { StudioPropsCustomizer } from "./studio-props-customizer"

interface StudioDockProps {
  item: StudioItem | null
  onScrollToDocs?: () => void
}

const DOCK_CAPSULE =
  "pointer-events-auto flex max-w-full items-center gap-1.5 rounded-lg border border-border/80 bg-[var(--p-header-bg)] p-1.5 shadow-sm backdrop-blur-md"

/**
 * Floating action dock at the bottom-center of the preview stage.
 * - Desktop (`>= sm`): shows all item actions in unified `rounded-md` pills.
 * - Mobile (`< sm`): keeps `View` and `Variant` (plus `Customize` if present)
 *   and groups `Code`, `Install`, `Docs`, `Fullscreen`, and `Prev/Next` into a
 *   vertical 3-dots `DropdownMenu`.
 */
export function StudioVariantBar({ item, onScrollToDocs }: StudioDockProps) {
  const navigate = useNavigate()
  const storedVariantId = useStudioStore((state) => state.activeVariantId)
  const setActiveVariantId = useStudioStore((state) => state.setActiveVariantId)
  const codeOpen = useStudioStore((state) => state.codeOpen)
  const setCodeOpen = useStudioStore((state) => state.setCodeOpen)
  const customizerValues = useStudioStore((state) => state.customizerValues)
  const setCustomizerValue = useStudioStore((state) => state.setCustomizerValue)
  const resetCustomizer = useStudioStore((state) => state.resetCustomizer)

  const dockRef = useRef<HTMLDivElement>(null)
  const [installOpen, setInstallOpen] = useState(false)

  const variants = useMemo(() => item?.variants ?? [], [item?.variants])
  const selectItems = useMemo(
    () => variants.map((v) => ({ value: v.id, label: v.title })),
    [variants]
  )
  const { prev, next } = useMemo(
    () =>
      item
        ? getStudioAdjacentItems(item)
        : { prev: undefined, next: undefined },
    [item]
  )

  if (!item) return null

  const hasDocs = item.collection !== "blocks"
  const activeVariant =
    variants.find((variant) => variant.id === storedVariantId) ??
    variants[0] ??
    null

  const goAdjacent = (
    target: StudioItem | undefined,
    direction: "back" | "forward"
  ) => {
    if (!target) return
    play("attention", { direction, emphasis: "subtle" })
    void navigate({ href: getStudioItemHref(target) })
  }

  return (
    <div className="pointer-events-none absolute bottom-3.5 left-1/2 z-20 flex w-full max-w-[calc(100%-1.5rem)] -translate-x-1/2 justify-center sm:bottom-4">
      <div
        ref={dockRef}
        role="toolbar"
        aria-label="Component controls"
        className={DOCK_CAPSULE}
      >
        {/* View */}
        <Tooltip>
          <TooltipTrigger asChild>
            <DockActionPill
              icon={<EyeIcon size={16} aria-hidden="true" />}
              label="View"
              active={!codeOpen}
              alwaysShowLabel
              aria-pressed={!codeOpen}
              aria-label="Preview mode"
              onClick={() => {
                play("tap", { emphasis: "subtle" })
                setCodeOpen(false)
              }}
            />
          </TooltipTrigger>
          {codeOpen ? (
            <TooltipContent side="top" className="text-[11px]">
              Preview
            </TooltipContent>
          ) : null}
        </Tooltip>

        {/* Code (Desktop >= sm) */}
        <div className="hidden sm:inline-flex">
          <Tooltip>
            <TooltipTrigger asChild>
              <DockActionPill
                icon={<CodeIcon size={16} aria-hidden="true" />}
                label="Code"
                active={codeOpen}
                alwaysShowLabel
                aria-pressed={codeOpen}
                aria-label="Toggle source code"
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  setCodeOpen(!codeOpen)
                }}
              />
            </TooltipTrigger>
            {!codeOpen ? (
              <TooltipContent side="top" className="text-[11px]">
                Source Code <Kbd className="ml-1 font-mono text-[10px]">C</Kbd>
              </TooltipContent>
            ) : null}
          </Tooltip>
        </div>

        {/* Variant selector */}
        {variants.length > 0 ? (
          <Select
            value={activeVariant?.id ?? null}
            items={selectItems}
            onValueChange={(nextId) => {
              if (!nextId) return
              play("tap", { emphasis: "subtle" })
              setActiveVariantId(nextId)
            }}
          >
            <SelectTrigger
              size="sm"
              aria-label="Component variants"
              className="h-9 min-h-9 w-auto max-w-36 min-w-28 rounded-md border border-border/60 bg-[var(--p-pill)] px-3 text-xs font-medium text-foreground shadow-none before:hidden hover:bg-[var(--p-pill-hover)] sm:min-h-9 sm:max-w-44 sm:text-xs"
            >
              <SelectValue placeholder="Variant" />
            </SelectTrigger>

            <SelectContent
              side="top"
              align="center"
              sideOffset={12}
              alignItemWithTrigger={false}
              className="max-w-[min(18rem,calc(100vw-2rem))] min-w-44"
            >
              {variants.map((variant) => (
                <SelectItem
                  key={variant.id}
                  value={variant.id}
                  className="text-xs sm:text-sm"
                >
                  {variant.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}

        {/* Customize (Props Popover) */}
        {item.controls && item.controls.length > 0 ? (
          <StudioPropsCustomizer
            controls={item.controls}
            settingsConfig={item.settingsConfig}
            values={customizerValues}
            onChange={setCustomizerValue}
            onReset={resetCustomizer}
            side="top"
            align="center"
            variant="dock"
          />
        ) : null}

        {/* Visual divider separating core modes/variant from utilities */}
        <span
          aria-hidden="true"
          className="mx-0.5 hidden h-4 w-px shrink-0 bg-border/60 sm:block"
        />

        {/* Install Popover (trigger visible >= sm; also opened from mobile menu) */}
        <StudioInstallPopover
          item={item}
          side="top"
          align="center"
          open={installOpen}
          onOpenChange={setInstallOpen}
          anchor={dockRef}
          triggerClassName="hidden sm:flex"
        />

        {/* Docs scroll trigger (Desktop >= sm) */}
        {hasDocs && onScrollToDocs ? (
          <div className="hidden sm:inline-flex">
            <Tooltip>
              <TooltipTrigger asChild>
                <DockActionPill
                  icon={<BookOpenIcon size={16} aria-hidden="true" />}
                  label="Docs"
                  active={false}
                  alwaysShowLabel
                  aria-label="Scroll to documentation"
                  onClick={() => {
                    play("tap", { emphasis: "subtle" })
                    onScrollToDocs()
                  }}
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="text-[11px]">
                Documentation{" "}
                <Kbd className="ml-1 font-mono text-[10px]">F</Kbd>
              </TooltipContent>
            </Tooltip>
          </div>
        ) : null}

        {/* Fullscreen preview (Desktop >= sm) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              to="/blocks-preview/$slug"
              params={{ slug: item.slug }}
              search={activeVariant ? { variant: activeVariant.id } : undefined}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play("tap", { emphasis: "subtle" })}
              aria-label="Fullscreen preview"
              className={dockPillClassName(
                false,
                "hidden transition-transform hover:scale-105 active:scale-95 sm:inline-flex"
              )}
            >
              <CornersOutIcon size={16} aria-hidden="true" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="top" className="text-[11px]">
            Fullscreen Preview
          </TooltipContent>
        </Tooltip>

        {/* Prev / Next (Desktop >= sm) */}
        {prev || next ? (
          <div className="hidden items-center gap-0.5 border-l border-border/50 pl-1 sm:flex">
            <Tooltip>
              <TooltipTrigger asChild>
                <DockActionPill
                  icon={
                    <CaretLeftIcon size={15} weight="bold" aria-hidden="true" />
                  }
                  label="Previous"
                  disabled={!prev}
                  aria-label="Previous component"
                  onClick={() => goAdjacent(prev, "back")}
                  className={cn(!prev && "pointer-events-none opacity-35")}
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="text-[11px]">
                Previous <Kbd className="ml-1 font-mono text-[10px]">←</Kbd>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <DockActionPill
                  icon={
                    <CaretRightIcon
                      size={15}
                      weight="bold"
                      aria-hidden="true"
                    />
                  }
                  label="Next"
                  disabled={!next}
                  aria-label="Next component"
                  onClick={() => goAdjacent(next, "forward")}
                  className={cn(!next && "pointer-events-none opacity-35")}
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="text-[11px]">
                Next <Kbd className="ml-1 font-mono text-[10px]">→</Kbd>
              </TooltipContent>
            </Tooltip>
          </div>
        ) : null}

        {/* Mobile (< sm): 3-dots vertical DropdownMenu for secondary actions */}
        <div className="inline-flex sm:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="More component actions"
                  onClick={() => play("tap", { emphasis: "subtle" })}
                  className={dockPillClassName(false, "w-9 px-0")}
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
              side="top"
              align="end"
              sideOffset={12}
              className="w-52"
            >
              <DropdownMenuItem
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  setCodeOpen(!codeOpen)
                }}
              >
                <CodeIcon size={16} aria-hidden="true" />
                <span>Source Code</span>
                {codeOpen ? (
                  <CheckIcon
                    size={14}
                    className="ml-auto text-primary"
                    aria-hidden="true"
                  />
                ) : null}
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => {
                  play("tap", { emphasis: "subtle" })
                  setInstallOpen(true)
                }}
              >
                <TerminalIcon size={16} aria-hidden="true" />
                <span>Install</span>
              </DropdownMenuItem>

              {hasDocs && onScrollToDocs ? (
                <DropdownMenuItem
                  onClick={() => {
                    play("tap", { emphasis: "subtle" })
                    onScrollToDocs()
                  }}
                >
                  <BookOpenIcon size={16} aria-hidden="true" />
                  <span>Documentation</span>
                </DropdownMenuItem>
              ) : null}

              <DropdownMenuItem
                render={
                  <Link
                    to="/blocks-preview/$slug"
                    params={{ slug: item.slug }}
                    search={
                      activeVariant ? { variant: activeVariant.id } : undefined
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

              {prev || next ? (
                <>
                  <DropdownMenuSeparator />
                  <div className="flex items-center justify-between gap-1">
                    <DropdownMenuItem
                      disabled={!prev}
                      onClick={() => goAdjacent(prev, "back")}
                      className="flex-1 justify-start"
                    >
                      <CaretLeftIcon size={15} aria-hidden="true" />
                      <span>Prev</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={!next}
                      onClick={() => goAdjacent(next, "forward")}
                      className="flex-1 justify-end"
                    >
                      <span>Next</span>
                      <CaretRightIcon size={15} aria-hidden="true" />
                    </DropdownMenuItem>
                  </div>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}

export const StudioDock = StudioVariantBar
