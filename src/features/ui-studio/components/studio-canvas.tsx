/* eslint-disable react-hooks/static-components */
import { SpinnerGapIcon } from "@phosphor-icons/react"
import { Suspense, useCallback, useEffect, useRef, useState } from "react"

import { CodeBlock } from "@/registry/ui/code-block"
import { cn } from "@/shared/lib/utils"

import type { StudioItem } from "../model/types"
import {
  getLiveDemo,
  getRecordByItem,
  loadStudioSourceFiles,
  resolveCanvasLayout,
  type StudioSourceFile,
} from "../model/unified-registry.adapter"
import { useStudioStore } from "../store/studio-store"
import { StudioCanvasBackground } from "./studio-canvas-background"

interface StudioCanvasProps {
  item: StudioItem
}

function kebabToPascal(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")
}

function hookExportName(slug: string): string {
  return `use${kebabToPascal(slug.replace(/^use-/, ""))}`
}

/** Renders the selected variant (or base demo) inside a Suspense boundary. */
function LiveStage({
  item,
  variantId,
}: {
  item: StudioItem
  variantId?: string
}) {
  const variant = item.variants?.find((entry) => entry.id === variantId)
  const VariantComponent = variant?.component
  const Demo = VariantComponent ?? getLiveDemo(item)

  if (Demo) {
    return (
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center">
            <SpinnerGapIcon
              size={24}
              className="animate-spin text-muted-foreground"
              aria-label="Loading preview"
            />
          </div>
        }
      >
        <Demo />
      </Suspense>
    )
  }

  const record = getRecordByItem(item.id)
  const Schematic = record?.schematic
  if (Schematic) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Schematic />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
      <p className="text-[11px] font-semibold text-muted-foreground">
        No live preview
      </p>
      <p className="max-w-xs text-sm text-muted-foreground">
        This entry ships documentation only. Open the Code tab to read the
        source.
      </p>
    </div>
  )
}

/** hook-code render mode: read the real registry source instead of a fake demo. */
function HookCodeStage({
  item,
  hasVariants,
}: {
  item: StudioItem
  hasVariants: boolean
}) {
  const [filesState, setFilesState] = useState<{
    itemId: string
    files: StudioSourceFile[]
  }>({ itemId: item.id, files: [] })

  useEffect(() => {
    let cancelled = false
    void loadStudioSourceFiles(item).then((files) => {
      if (!cancelled) {
        setFilesState({ itemId: item.id, files })
      }
    })
    return () => {
      cancelled = true
    }
  }, [item])

  const primary = filesState.itemId === item.id ? filesState.files[0] : null
  if (!primary) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-sm text-muted-foreground">
        Loading source...
      </div>
    )
  }
  const importPath = `@/hooks/${item.slug}`
  const exportName = hookExportName(item.slug)
  return (
    <div
      className={cn(
        "no-scrollbar flex h-full w-full max-w-2xl flex-col gap-3 overflow-y-auto px-4 pt-14 sm:px-6",
        hasVariants ? "pb-20" : "pb-8"
      )}
    >
      <p className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground/60 uppercase">
        {exportName}
      </p>
      <CodeBlock
        code={`import { ${exportName} } from "${importPath}"\n\n// Full source → use the Code tab for every file in this hook.`}
        language="tsx"
        className="shrink-0 rounded-lg border border-border/60"
        showLineNumbers={false}
      />
      <CodeBlock
        code={primary.code}
        language="typescript"
        className="min-h-0 rounded-lg border border-border/60"
        showLineNumbers
        maxLines={18}
      />
    </div>
  )
}

const MIN_STAGE_WIDTH = 320

/**
 * Stage frame: renders live demo, hook source, or block iframe over a calm
 * studio surface with symmetric left/right resize handles on desktop.
 */
export function StudioCanvas({ item }: StudioCanvasProps) {
  const storedVariantId = useStudioStore((state) => state.activeVariantId)
  const showGrid = useStudioStore((state) => state.showGrid)
  const activeVariantId = storedVariantId ?? item.variants?.[0]?.id

  const isBlock = item.collection === "blocks"
  const isGlassStage = item.slug.startsWith("glass-")
  const isFullBleed = resolveCanvasLayout(item) === "full"
  const hasVariants = (item.variants?.length ?? 0) > 0

  const containerRef = useRef<HTMLDivElement>(null)
  const [resizeState, setResizeState] = useState<{
    itemId: string
    width: number | null
  }>({ itemId: item.id, width: null })
  const [isDragging, setIsDragging] = useState(false)

  const stageWidth = resizeState.itemId === item.id ? resizeState.width : null
  const setStageWidth = useCallback(
    (width: number | null) => {
      setResizeState({ itemId: item.id, width })
    },
    [item.id]
  )

  const startResize = useCallback(
    (side: "left" | "right") => (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return
      e.preventDefault()

      const container = containerRef.current
      if (!container) return

      const maxWidth = container.clientWidth
      const startWidth = stageWidth ?? maxWidth
      const startX = e.clientX
      setIsDragging(true)

      const onPointerMove = (moveEvent: PointerEvent) => {
        const delta = moveEvent.clientX - startX
        // Symmetric resize from center: dragging inward narrows both sides
        const signedDelta = side === "right" ? delta * 2 : -delta * 2
        const nextWidth = Math.round(
          Math.min(
            Math.max(startWidth + signedDelta, MIN_STAGE_WIDTH),
            maxWidth
          )
        )
        setStageWidth(nextWidth >= maxWidth - 4 ? null : nextWidth)
      }

      const onPointerUp = () => {
        setIsDragging(false)
        window.removeEventListener("pointermove", onPointerMove)
        window.removeEventListener("pointerup", onPointerUp)
      }

      window.addEventListener("pointermove", onPointerMove)
      window.addEventListener("pointerup", onPointerUp)
    },
    [setStageWidth, stageWidth]
  )

  const stageContent = isBlock ? (
    <div className="relative h-full min-h-0 w-full flex-1">
      <iframe
        key={item.slug}
        src={`/blocks-preview/${item.slug}`}
        title={`${item.title} preview`}
        className={cn(
          "absolute inset-0 h-full w-full border-0 bg-background",
          isDragging && "pointer-events-none"
        )}
      />
    </div>
  ) : item.renderMode === "hook-code" ? (
    <div className="no-scrollbar flex h-full min-h-0 flex-1 items-start justify-center overflow-y-auto">
      <HookCodeStage item={item} hasVariants={hasVariants} />
    </div>
  ) : isFullBleed ? (
    <div className="relative h-full min-h-0 w-full flex-1 overflow-hidden [&>*]:size-full [&>*]:rounded-none [&>*]:border-0 [&>*]:shadow-none">
      <LiveStage item={item} variantId={activeVariantId} />
    </div>
  ) : (
    <div
      className={cn(
        "no-scrollbar flex h-full min-h-0 flex-1 flex-col items-center overflow-auto px-4 pt-6 sm:px-8 sm:pt-14",
        hasVariants ? "pb-24" : "pb-20"
      )}
    >
      <div className="my-auto flex w-full justify-center">
        <LiveStage item={item} variantId={activeVariantId} />
      </div>
    </div>
  )

  return (
    <StudioCanvasBackground
      ref={containerRef}
      showGrid={stageWidth !== null || showGrid}
      className="relative flex h-full min-h-0 w-full flex-1 items-center justify-center"
    >
      {isGlassStage ? (
        <>
          <img
            src="/images/glass-stage-bg.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full object-cover brightness-[1.28] contrast-[0.86] saturate-[0.85] select-none dark:brightness-[0.82] dark:contrast-100 dark:saturate-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white/50 select-none dark:bg-transparent"
          />
        </>
      ) : null}

      {/* Floating width readout badge when resized */}
      {stageWidth !== null ? (
        <button
          type="button"
          onClick={() => setStageWidth(null)}
          title="Click to reset to 100% width"
          className="absolute top-3.5 left-1/2 z-20 -translate-x-1/2 cursor-pointer rounded-md border border-border/60 bg-background/90 px-2.5 py-1 font-mono text-[11px] font-medium text-foreground shadow-xs backdrop-blur-md transition-colors hover:bg-muted"
        >
          {stageWidth}px · Reset
        </button>
      ) : null}

      {/* Centered Resizable Stage Frame */}
      <div
        style={stageWidth !== null ? { width: `${stageWidth}px` } : undefined}
        className={cn(
          "relative z-10 flex h-full min-h-0 min-w-0 flex-col",
          stageWidth === null
            ? "w-full flex-1"
            : isGlassStage
              ? "max-w-full border-x border-white/20"
              : "max-w-full border-x border-border/60 bg-muted/80 shadow-sm dark:bg-muted/50"
        )}
      >
        {/* Left Resize Handle (Desktop >= md) */}
        <button
          type="button"
          aria-label="Resize stage width from left edge (double-click to reset)"
          title="Drag to resize · Double-click to reset"
          onPointerDown={startResize("left")}
          onDoubleClick={() => setStageWidth(null)}
          className="group absolute inset-y-0 -left-2.5 z-20 hidden w-5 cursor-ew-resize items-center justify-center outline-none md:flex"
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-colors",
              isDragging
                ? "bg-foreground/30"
                : "bg-transparent group-hover:bg-border"
            )}
          />
          <span
            className={cn(
              "relative flex h-11 w-3 items-center justify-center gap-0.5 rounded-full border shadow-xs backdrop-blur-sm transition-all duration-150",
              isDragging
                ? "scale-y-105 border-foreground/35 bg-background opacity-100 shadow-sm"
                : "border-border/70 bg-background/90 opacity-45 group-hover:scale-y-105 group-hover:border-foreground/30 group-hover:bg-background group-hover:opacity-100"
            )}
          >
            <span
              className={cn(
                "h-4 w-px rounded-full transition-colors",
                isDragging
                  ? "bg-foreground/70"
                  : "bg-muted-foreground/45 group-hover:bg-foreground/65"
              )}
            />
            <span
              className={cn(
                "h-4 w-px rounded-full transition-colors",
                isDragging
                  ? "bg-foreground/70"
                  : "bg-muted-foreground/45 group-hover:bg-foreground/65"
              )}
            />
          </span>
        </button>

        {stageContent}

        {/* Right Resize Handle (Desktop >= md) */}
        <button
          type="button"
          aria-label="Resize stage width from right edge (double-click to reset)"
          title="Drag to resize · Double-click to reset"
          onPointerDown={startResize("right")}
          onDoubleClick={() => setStageWidth(null)}
          className="group absolute inset-y-0 -right-2.5 z-20 hidden w-5 cursor-ew-resize items-center justify-center outline-none md:flex"
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-colors",
              isDragging
                ? "bg-foreground/30"
                : "bg-transparent group-hover:bg-border"
            )}
          />
          <span
            className={cn(
              "relative flex h-11 w-3 items-center justify-center gap-0.5 rounded-full border shadow-xs backdrop-blur-sm transition-all duration-150",
              isDragging
                ? "scale-y-105 border-foreground/35 bg-background opacity-100 shadow-sm"
                : "border-border/70 bg-background/90 opacity-45 group-hover:scale-y-105 group-hover:border-foreground/30 group-hover:bg-background group-hover:opacity-100"
            )}
          >
            <span
              className={cn(
                "h-4 w-px rounded-full transition-colors",
                isDragging
                  ? "bg-foreground/70"
                  : "bg-muted-foreground/45 group-hover:bg-foreground/65"
              )}
            />
            <span
              className={cn(
                "h-4 w-px rounded-full transition-colors",
                isDragging
                  ? "bg-foreground/70"
                  : "bg-muted-foreground/45 group-hover:bg-foreground/65"
              )}
            />
          </span>
        </button>
      </div>
    </StudioCanvasBackground>
  )
}
