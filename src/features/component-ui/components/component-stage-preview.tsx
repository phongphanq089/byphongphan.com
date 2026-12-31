import { FileCode2, Loader2 } from "lucide-react"
import { Suspense } from "react"

import { CodeBlock, CodeBlockCopyButton } from "@/registry/ui/code-block"
import { cn } from "@/shared/lib/utils"
import { ScrollArea } from "@/shared/ui/core/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/core/tabs"

export interface ComponentStagePreviewProps {
  slug: string
  liveDemo?: React.ComponentType | null
  code: string
  className?: string
  schematicType?: unknown
  eager?: boolean
}

export function ComponentStagePreview({
  slug,
  liveDemo: LiveDemo,
  code,
  className,
}: ComponentStagePreviewProps) {
  const isGlassStage = slug.startsWith("glass-")

  return (
    <div
      className={cn(
        "relative flex w-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-accent px-2 pb-2 shadow transition-all duration-300 dark:border-white/10",
        className
      )}
    >
      <Tabs defaultValue="preview" className="flex w-full flex-col gap-0">
        <div className="flex h-11 items-center justify-between px-4">
          <TabsList variant="line" className="h-full gap-4 bg-transparent p-0">
            <TabsTrigger
              value="preview"
              className="relative -mb-px h-full cursor-pointer rounded-none border-b-2 border-transparent px-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground data-active:text-foreground data-active:shadow-none"
            >
              Preview
            </TabsTrigger>
            <TabsTrigger
              value="code"
              className="relative -mb-px h-full cursor-pointer rounded-none border-b-2 border-transparent px-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground data-active:text-foreground data-active:shadow-none"
            >
              Code
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 font-mono text-xs text-muted-foreground sm:flex">
              <FileCode2 className="size-3.5 text-primary" />
              <span>{slug}.tsx</span>
            </div>
            <div className="hidden h-3 w-px bg-border/60 sm:block" />
            <CodeBlockCopyButton
              value={code}
              position="inline"
              className="h-7 text-xs text-muted-foreground hover:text-foreground"
            />
          </div>
        </div>

        <TabsContent
          value="preview"
          className="m-0 w-full flex-1 overflow-hidden rounded-lg bg-background outline-none"
        >
          <div
            className={cn(
              "relative flex w-full items-center justify-center p-4 md:p-8",
              isGlassStage ? "min-h-[420px]" : "min-h-[380px]"
            )}
          >
            {isGlassStage && (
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
            )}
            <div className="relative z-10 flex w-full items-center justify-center">
              {LiveDemo ? (
                <Suspense fallback={<StageLoader />}>
                  <LiveDemo />
                </Suspense>
              ) : (
                <div className="flex min-h-[250px] items-center justify-center text-xs text-muted-foreground">
                  No preview available
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent
          value="code"
          className="m-0 flex-1 rounded-lg bg-background outline-none"
        >
          <ScrollArea className="max-h-[520px] w-full" scrollFade>
            <CodeBlock
              code={code}
              language="tsx"
              showLineNumbers
              className="rounded-none border-0 bg-transparent"
            />
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function StageLoader() {
  return (
    <div className="flex min-h-[250px] w-full items-center justify-center">
      <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground/60">
        <Loader2 className="size-4 animate-spin text-primary" />
        <span className="tracking-wider uppercase">Loading preview...</span>
      </div>
    </div>
  )
}
