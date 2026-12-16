import { FileCode2, Pencil } from "lucide-react"
import { lazy, Suspense, useMemo, useState } from "react"

import { AdminContentCard } from "@/admin"
import { AdminMediaPickerDialog } from "@/admin/components/admin-media-picker-dialog"
import {
  uploadedResultToMediaAsset,
  uploadToImageKit,
} from "@/admin/features/media/upload-imagekit"
import { useCreateMediaAssetsMutation } from "@/admin/features/media/use-media-library"
import { Button } from "@/shared/ui/core/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/core/dialog"
import { Skeleton } from "@/shared/ui/core/skeleton"

const LazyEditor = lazy(() =>
  import("@/admin/editor").then((mod) => ({ default: mod.Editor }))
)

interface PostEditorContentFrameProps {
  content: Record<string, unknown>
  onContentChange?: (content: Record<string, unknown>) => void
}

export function PostEditorContentFrame({
  content,
  onContentChange,
}: PostEditorContentFrameProps) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [draftContent, setDraftContent] =
    useState<Record<string, unknown>>(content)
  const [previewKey, setPreviewKey] = useState(0)

  const initialJson = useMemo(() => JSON.stringify(content), [content])
  const draftJson = useMemo(() => JSON.stringify(draftContent), [draftContent])
  const createAssetsMutation = useCreateMediaAssetsMutation()

  const handleOpenEditor = () => {
    setDraftContent(content)
    setEditorOpen(true)
  }

  const handleApply = () => {
    onContentChange?.(draftContent)
    setPreviewKey((prev) => prev + 1)
    setEditorOpen(false)
  }

  return (
    <>
      <AdminContentCard
        title={
          <span className="inline-flex items-center gap-2 text-sm font-semibold">
            <FileCode2 className="size-4 text-muted-foreground" />
            <span>Article Content</span>
          </span>
        }
        description="Preview of your article content"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenEditor}
            className="gap-1.5 text-xs"
          >
            <Pencil className="size-3.5" />
            <span>Edit Content</span>
          </Button>
        }
        variant="default"
        minHeight="min-h-[320px]"
        padding="default"
        className="flex-1"
      >
        <Suspense
          fallback={
            <Skeleton className="min-h-[240px] w-full rounded-xl border border-border/50" />
          }
        >
          <LazyEditor
            key={previewKey}
            readOnly
            variant="frameless"
            defaultValue={initialJson}
            minHeight={220}
            placeholder="No content yet. Click 'Edit Content' to start writing..."
          />
        </Suspense>
      </AdminContentCard>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="flex h-[90svh] max-h-[90svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
          <DialogHeader className="shrink-0 border-b border-border/70 px-6 py-4 pr-12">
            <DialogTitle className="text-base">
              Edit Article Content
            </DialogTitle>
            <DialogDescription className="text-xs">
              Write, format, and arrange content blocks. Click Apply Changes
              when finished.
            </DialogDescription>
          </DialogHeader>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Suspense
              fallback={
                <Skeleton className="m-4 min-h-[420px] flex-1 rounded-xl border border-border/70 sm:m-6" />
              }
            >
              <LazyEditor
                variant="default"
                defaultValue={draftJson}
                minHeight={420}
                className="rounded-none border-0"
                onChange={(data) => setDraftContent(data.state)}
                onUploadImage={async (file, { signal, onProgress }) => {
                  const res = await uploadToImageKit(file, {
                    folder: "blog",
                    signal,
                    onProgress,
                  })
                  await createAssetsMutation.mutateAsync([
                    uploadedResultToMediaAsset(res, file, "blog"),
                  ])
                  return {
                    url: res.url,
                    altText: file.name.replace(/\.[^/.]+$/, ""),
                    serverId: res.fileId,
                  }
                }}
                renderMediaPicker={({
                  open,
                  onOpenChange,
                  value,
                  allowedKinds,
                  onSelect,
                }) => (
                  <AdminMediaPickerDialog
                    open={open}
                    onOpenChange={onOpenChange}
                    value={value}
                    allowedKinds={allowedKinds}
                    defaultFolder="blog"
                    onSelect={(asset) =>
                      onSelect({ url: asset.url, altText: asset.altText })
                    }
                  />
                )}
              />
            </Suspense>
          </div>

          <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t border-border/70 bg-muted/20 px-6 py-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditorOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleApply}>
              Apply Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
