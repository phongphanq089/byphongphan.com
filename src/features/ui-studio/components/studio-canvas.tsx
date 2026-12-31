/* eslint-disable react-hooks/static-components */
import { SpinnerGapIcon } from "@phosphor-icons/react"
import { Suspense, useEffect, useState } from "react"

import { CodeBlock } from "@/registry/ui/code-block"
import { MobileMockup, TabletMockup } from "@/registry/ui/device-mockup"
import { useMediaQuery } from "@/shared/hooks/use-media-query"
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

/**
 * Stage frame: renders live demo, hook source, or block iframe over a calm
 * studio surface with Desktop / Tablet / Mobile viewport switching.
 */
export function StudioCanvas({ item }: StudioCanvasProps) {
  const storedVariantId = useStudioStore((state) => state.activeVariantId)
  const showGrid = useStudioStore((state) => state.showGrid)
  const storedViewport = useStudioStore((state) => state.viewport)
  const canSwitchViewport = useMediaQuery("lg")
  const viewport = canSwitchViewport ? storedViewport : "desktop"
  const activeVariantId = storedVariantId ?? item.variants?.[0]?.id

  const isBlock = item.collection === "blocks"
  const isGlassStage = item.slug.startsWith("glass-")
  const isFullBleed = resolveCanvasLayout(item) === "full"
  const hasVariants = (item.variants?.length ?? 0) > 0
  const isNarrowViewport = viewport !== "desktop"
  const useIframeViewport =
    isBlock || (isNarrowViewport && item.renderMode !== "hook-code")

  const previewUrl = isBlock
    ? `/blocks-preview/${item.slug}`
    : activeVariantId
      ? `/blocks-preview/${item.slug}?variant=${encodeURIComponent(activeVariantId)}`
      : `/blocks-preview/${item.slug}`

  const previewIframe = (
    <iframe
      key={previewUrl}
      src={previewUrl}
      title={`${item.title} preview`}
      className="size-full border-0 bg-background"
    />
  )

  const stageContent = useIframeViewport ? (
    viewport === "tablet" ? (
      <div className="no-scrollbar flex h-full min-h-0 flex-1 items-center justify-center overflow-auto px-4 pt-6 pb-24">
        <TabletMockup
          variant="spaceBlack"
          className="w-full max-w-[480px] drop-shadow-2xl"
        >
          <div className="[container-type:size] relative size-full">
            <div
              className="absolute top-0 left-0 origin-top-left"
              style={{
                width: 768,
                height: 1065,
                transform: "scale(tan(atan2(100cqw, 768px)))",
              }}
            >
              {previewIframe}
            </div>
          </div>
        </TabletMockup>
      </div>
    ) : viewport === "mobile" ? (
      <div className="no-scrollbar flex h-full min-h-0 flex-1 items-center justify-center overflow-auto px-4 pt-6 pb-24">
        <MobileMockup
          finish="blackTitanium"
          className="w-full max-w-[310px] drop-shadow-2xl"
        >
          {previewIframe}
        </MobileMockup>
      </div>
    ) : (
      <div className="relative h-full min-h-0 w-full flex-1">
        <iframe
          key={previewUrl}
          src={previewUrl}
          title={`${item.title} preview`}
          className="absolute inset-0 h-full w-full border-0 bg-background"
        />
      </div>
    )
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

  const viewportWidth =
    !useIframeViewport && viewport === "tablet"
      ? 768
      : !useIframeViewport && viewport === "mobile"
        ? 390
        : null

  return (
    <StudioCanvasBackground
      showGrid={isNarrowViewport || showGrid}
      showDashedGrid={isNarrowViewport}
      className="relative flex h-full min-h-0 w-full flex-1 items-center justify-center"
    >
      {/* Centered Viewport Stage Frame */}
      <div
        style={
          viewportWidth !== null ? { width: `${viewportWidth}px` } : undefined
        }
        className={cn(
          "relative z-10 flex h-full min-h-0 min-w-0 flex-col transition-[width] duration-300 ease-out",
          viewportWidth === null
            ? "w-full flex-1"
            : isGlassStage
              ? "max-w-full overflow-clip border-x border-white/20 shadow-xl"
              : "max-w-full border-x border-border/80 bg-background shadow-xl"
        )}
      >
        {isGlassStage && !useIframeViewport ? (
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

        {stageContent}
      </div>
    </StudioCanvasBackground>
  )
}
