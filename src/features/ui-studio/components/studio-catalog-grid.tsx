import { ArrowLeftIcon } from "@phosphor-icons/react"
import { Link, useNavigate } from "@tanstack/react-router"
import { motion } from "motion/react"
import { type ReactNode, useId, useMemo } from "react"

import { BLOCKS_DATA } from "@/features/blocks"
import { BlockCard } from "@/features/blocks/components/block-card"
import { CRAFT_DATA, PRIMITIVES_DATA } from "@/features/component-ui"
import { ComponentCard } from "@/features/component-ui/components/component-card"
import { HOOKS_DATA } from "@/features/hooks"
import { HookTile } from "@/features/hooks/components/hook-tile"
import {
  BLOCK_CATEGORIES,
  CRAFT_CATEGORIES,
  HOOK_CATEGORIES,
  VALID_BLOCK_CATEGORY_IDS,
  VALID_COMPONENT_CATEGORY_IDS,
  VALID_CRAFT_CATEGORY_IDS,
  VALID_HOOK_CATEGORY_IDS,
} from "@/shared/config"
import { playClickSound, playHoverSound } from "@/shared/lib/client/sound/sound"
import { cn } from "@/shared/lib/utils"
import { EditorialBlueprintBanner } from "@/shared/ui/system/editorial-blueprint-banner"

import { getStudioSegmentLabel } from "../model/unified-registry.adapter"

const ALL_CATEGORIES = "all"

interface StudioCatalogGridProps {
  /** Route segment: null → all items; "primitives"/"craft"/"blocks"/"hooks" → collection; otherwise category id. */
  segment: string | null
}

function filterBySegment<T extends { category: string }>(
  items: T[],
  segment: string | null
): T[] {
  if (!segment) return items
  if (
    (VALID_COMPONENT_CATEGORY_IDS as readonly string[]).includes(segment) ||
    (VALID_BLOCK_CATEGORY_IDS as readonly string[]).includes(segment) ||
    (VALID_HOOK_CATEGORY_IDS as readonly string[]).includes(segment)
  ) {
    return items.filter((item) => item.category === segment)
  }
  return items
}

type CategoryOption = { id: string; label: string }

/**
 * Master catalog: `max-w-7xl` centered column.
 * Uses horizontal pill filter chips for tactile, modern category switching.
 */
export function StudioCatalogGrid({ segment }: StudioCatalogGridProps) {
  const navigate = useNavigate()

  const isCraftCategory =
    segment !== null &&
    (VALID_CRAFT_CATEGORY_IDS as readonly string[]).includes(segment)
  const isBlockCategory =
    segment !== null &&
    (VALID_BLOCK_CATEGORY_IDS as readonly string[]).includes(segment)
  const isHookCategory =
    segment !== null &&
    (VALID_HOOK_CATEGORY_IDS as readonly string[]).includes(segment)

  const showPrimitives =
    !segment || segment === "primitives" || segment === "base"
  const showCraft =
    !segment || segment === "craft" || segment === "base" || isCraftCategory
  const showBlocks = !segment || segment === "blocks" || isBlockCategory
  const showHooks = !segment || segment === "hooks" || isHookCategory

  const primitiveItems = useMemo(
    () =>
      showPrimitives
        ? [...PRIMITIVES_DATA].sort((a, b) => a.name.localeCompare(b.name))
        : [],
    [showPrimitives]
  )
  const craftItems = useMemo(
    () => (showCraft ? filterBySegment(CRAFT_DATA, segment) : []),
    [segment, showCraft]
  )
  const blockItems = useMemo(
    () => (showBlocks ? filterBySegment(BLOCKS_DATA, segment) : []),
    [segment, showBlocks]
  )
  const hookItems = useMemo(
    () => (showHooks ? filterBySegment(HOOKS_DATA, segment) : []),
    [segment, showHooks]
  )

  const craftOptions = useMemo(() => {
    const present = new Set(CRAFT_DATA.map((item) => item.category))
    return CRAFT_CATEGORIES.filter((option) => present.has(option.id))
  }, [])

  const blockOptions = useMemo(() => {
    const present = new Set(BLOCKS_DATA.map((item) => item.category))
    return BLOCK_CATEGORIES.filter((option) => present.has(option.id))
  }, [])

  const hookOptions = useMemo(() => {
    const present = new Set(HOOKS_DATA.map((item) => item.category))
    return HOOK_CATEGORIES.filter((option) => present.has(option.id))
  }, [])

  // Filter value follows the URL: a category id, or "all" for the family root
  const craftFilter = isCraftCategory ? segment : ALL_CATEGORIES
  const blockFilter = isBlockCategory ? segment : ALL_CATEGORIES
  const hookFilter = isHookCategory ? segment : ALL_CATEGORIES

  const isCategorySegment = isCraftCategory || isBlockCategory || isHookCategory
  const visibleSectionCount =
    Number(showPrimitives) +
    Number(showCraft) +
    Number(showBlocks) +
    Number(showHooks)
  const isSingleSection = segment !== null && visibleSectionCount === 1

  const parentFamily = isCraftCategory
    ? { slug: "craft", label: "Craft" }
    : isBlockCategory
      ? { slug: "blocks", label: "Blocks" }
      : isHookCategory
        ? { slug: "hooks", label: "React Hooks" }
        : null

  const sectionTitle = (fallback: string) =>
    isCategorySegment ? getStudioSegmentLabel(segment, fallback) : fallback

  const total =
    primitiveItems.length +
    craftItems.length +
    blockItems.length +
    hookItems.length

  if (total === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
        <p className="text-[10px] font-medium tracking-[0.25em] text-muted-foreground/60 uppercase">
          Nothing here yet
        </p>
        <p className="max-w-56 text-sm text-muted-foreground">
          This collection has no entries in the local registry.
        </p>
      </div>
    )
  }

  /** Route to the family root (`all`) or the picked category page. */
  const handleCategorySelect = (
    family: "primitives" | "craft" | "blocks" | "hooks",
    value: string
  ) => {
    void navigate({
      to: "/ui/$collection",
      params: { collection: value === ALL_CATEGORIES ? family : value },
    })
  }

  const singleSectionFilter = isSingleSection ? (
    showCraft ? (
      <CatalogFilterPills
        value={craftFilter}
        onChange={(value) => handleCategorySelect("craft", value)}
        options={craftOptions}
      />
    ) : showBlocks ? (
      <CatalogFilterPills
        value={blockFilter}
        onChange={(value) => handleCategorySelect("blocks", value)}
        options={blockOptions}
      />
    ) : showHooks ? (
      <CatalogFilterPills
        value={hookFilter}
        onChange={(value) => handleCategorySelect("hooks", value)}
        options={hookOptions}
      />
    ) : null
  ) : null

  return (
    <div className="relative w-full">
      <div
        className={cn(
          "@container mx-auto flex w-full max-w-7xl flex-col px-4 pt-5 pb-12 sm:px-6 sm:pt-6 sm:pb-14",
          isSingleSection ? "gap-6" : "gap-10 sm:gap-12"
        )}
      >
        {segment ? (
          <header
            className={cn(
              "flex flex-col gap-3 border-b border-border/60",
              singleSectionFilter ? "pb-0" : "pb-4"
            )}
          >
            <div className="flex w-full items-center justify-between gap-4">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 font-mono text-xs tracking-wide text-muted-foreground"
              >
                <Link
                  to="/ui"
                  onClick={() => playClickSound()}
                  onMouseEnter={() => playHoverSound()}
                  className="group inline-flex items-center gap-1.5 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  <ArrowLeftIcon
                    size={13}
                    className="transition-transform duration-200 group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>All items</span>
                </Link>
                {parentFamily ? (
                  <>
                    <span aria-hidden="true" className="text-border">
                      /
                    </span>
                    <Link
                      to="/ui/$collection"
                      params={{ collection: parentFamily.slug }}
                      onClick={() => playClickSound()}
                      onMouseEnter={() => playHoverSound()}
                      className="transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                    >
                      {parentFamily.label}
                    </Link>
                  </>
                ) : null}
              </nav>
              <span className="font-mono text-xs tracking-wider text-muted-foreground tabular-nums">
                {String(total).padStart(2, "0")} items
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-[30px] sm:leading-[1.2]">
              {getStudioSegmentLabel(segment, segment)}
            </h1>

            {singleSectionFilter ? (
              <div className="-mb-px no-scrollbar w-full overflow-x-auto [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] sm:[mask-image:none]">
                {singleSectionFilter}
              </div>
            ) : null}
          </header>
        ) : (
          <EditorialBlueprintBanner
            density="wide"
            className="-mx-4 sm:-mx-6"
            eyebrow="UI Studio"
            meta={`${String(total).padStart(2, "0")} items`}
            title="Crafted UI for every interface"
            description="Browse, preview, and install tactile primitives, craft components, blocks, and React hooks built for production web apps."
            action={
              <Link
                to="/mcp"
                onClick={() => playClickSound()}
                onMouseEnter={() => playHoverSound()}
                className="inline-flex items-center justify-center rounded-full border border-foreground/55 px-6 py-2.5 font-mono text-[11px] font-normal tracking-[0.16em] whitespace-nowrap text-foreground uppercase transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Explore MCP
              </Link>
            }
          />
        )}

        {showPrimitives ? (
          <CatalogSection
            title="Primitives"
            count={primitiveItems.length}
            hideHeader={isSingleSection}
          >
            {primitiveItems.length === 0 ? (
              <CatalogEmptyState label="No primitives yet." />
            ) : (
              primitiveItems.map((component) => (
                <ComponentCard key={component.id} component={component} />
              ))
            )}
          </CatalogSection>
        ) : null}

        {showCraft ? (
          <CatalogSection
            title={sectionTitle("Craft")}
            count={craftItems.length}
            hideHeader={isSingleSection}
            filter={
              isSingleSection ? undefined : (
                <CatalogFilterPills
                  value={craftFilter}
                  onChange={(value) => handleCategorySelect("craft", value)}
                  options={craftOptions}
                />
              )
            }
          >
            {craftItems.length === 0 ? (
              <CatalogEmptyState label="No craft components in this category yet." />
            ) : (
              craftItems.map((component) => (
                <ComponentCard key={component.id} component={component} />
              ))
            )}
          </CatalogSection>
        ) : null}

        {showBlocks ? (
          <CatalogSection
            title={sectionTitle("Blocks")}
            count={blockItems.length}
            hideHeader={isSingleSection}
            filter={
              isSingleSection ? undefined : (
                <CatalogFilterPills
                  value={blockFilter}
                  onChange={(value) => handleCategorySelect("blocks", value)}
                  options={blockOptions}
                />
              )
            }
          >
            {blockItems.length === 0 ? (
              <CatalogEmptyState label="No blocks in this category yet." />
            ) : (
              blockItems.map((block) => (
                <BlockCard key={block.id} block={block} />
              ))
            )}
          </CatalogSection>
        ) : null}

        {showHooks ? (
          <CatalogSection
            title={sectionTitle("React Hooks")}
            count={hookItems.length}
            hideHeader={isSingleSection}
            filter={
              isSingleSection ? undefined : (
                <CatalogFilterPills
                  value={hookFilter}
                  onChange={(value) => handleCategorySelect("hooks", value)}
                  options={hookOptions}
                />
              )
            }
          >
            {hookItems.length === 0 ? (
              <CatalogEmptyState label="No hooks in this category yet." />
            ) : (
              hookItems.map((hook, index) => (
                <HookTile key={hook.id} hook={hook} index={index} />
              ))
            )}
          </CatalogSection>
        ) : null}
      </div>
    </div>
  )
}

function CatalogSection({
  title,
  count,
  variant = "grid",
  filter,
  hideHeader = false,
  children,
}: {
  title: string
  count: number
  variant?: "grid" | "block"
  filter?: ReactNode
  hideHeader?: boolean
  children: ReactNode
}) {
  return (
    <section aria-label={title} className="flex w-full flex-col gap-5">
      {!hideHeader ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
              {title}
            </h2>
            <span className="font-mono text-sm text-muted-foreground tabular-nums">
              {String(count).padStart(2, "0")}
            </span>
          </div>

          {filter ? (
            <div className="no-scrollbar w-full overflow-x-auto border-b border-border/60 [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] sm:[mask-image:none]">
              {filter}
            </div>
          ) : null}
        </div>
      ) : null}

      {variant === "block" ? (
        children
      ) : (
        <div className="grid grid-cols-1 gap-4 @[620px]:grid-cols-2 @[1020px]:grid-cols-3">
          {children}
          <CatalogMoreCard count={count} label={title.toLowerCase()} />
        </div>
      )}
    </section>
  )
}

function CatalogMoreCard({ count, label }: { count: number; label: string }) {
  if (count === 0) return null

  const needsTwoCol = count % 2 === 1
  const remThreeCol = count % 3
  if (!needsTwoCol && remThreeCol === 0) return null

  const visibilityClass =
    needsTwoCol && remThreeCol !== 0
      ? "hidden @[620px]:flex"
      : needsTwoCol && remThreeCol === 0
        ? "hidden @[620px]:flex @[1020px]:hidden"
        : "hidden @[1020px]:flex"

  const spanClass = remThreeCol === 1 ? "@[1020px]:col-span-2" : ""

  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-full min-h-[124px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/70 bg-muted/[0.12] p-6 text-center select-none",
        visibilityClass,
        spanClass
      )}
    >
      <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-muted-foreground/70 uppercase">
        More coming soon
      </span>
      <p className="max-w-56 text-xs text-muted-foreground/60">
        Additional {label} are being crafted.
      </p>
    </div>
  )
}

/**
 * Architectural hairline category tabs aligned directly on the grid baseline.
 */
function CatalogFilterPills({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (value: string) => void
  options: readonly CategoryOption[]
}) {
  const indicatorId = useId()
  const allOptions = useMemo(
    () => [{ id: ALL_CATEGORIES, label: "All" }, ...options],
    [options]
  )

  return (
    <div
      role="tablist"
      aria-label="Category filters"
      className="flex items-center gap-1"
    >
      {allOptions.map((option) => {
        const isActive = value === option.id
        return (
          <button
            key={option.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onMouseEnter={() => playHoverSound()}
            onClick={() => {
              playClickSound()
              onChange(option.id)
            }}
            className={cn(
              "shrink-0 cursor-pointer px-2.5 text-[13px] tracking-tight whitespace-nowrap transition-colors outline-none select-none first:pl-0",
              "focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-primary",
              isActive
                ? "font-semibold text-foreground"
                : "font-medium text-muted-foreground/75 hover:text-foreground"
            )}
          >
            <span className="relative inline-block pt-1 pb-2.5">
              {option.label}
              {isActive ? (
                <motion.span
                  layoutId={indicatorId}
                  transition={{ type: "spring", stiffness: 450, damping: 36 }}
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-foreground"
                />
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function CatalogEmptyState({ label }: { label: string }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/70 px-6 py-12 text-center">
      <p className="text-[10px] font-medium tracking-[0.25em] text-muted-foreground/50 uppercase">
        Nothing here yet
      </p>
      <p className="max-w-56 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
