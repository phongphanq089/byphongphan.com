import { FileCode2 } from "lucide-react"
import { lazy, Suspense, useMemo } from "react"

import { AdminContentCard } from "@/admin"
import { AdminMediaPickerDialog } from "@/admin/components/admin-media-picker-dialog"
import {
  uploadedResultToMediaAsset,
  uploadToImageKit,
} from "@/admin/features/media/upload-imagekit"
import { useCreateMediaAssetsMutation } from "@/admin/features/media/use-media-library"
import { Skeleton } from "@/shared/ui"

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
  const initialJson = useMemo(() => JSON.stringify(content), [content])
  const createAssetsMutation = useCreateMediaAssetsMutation()

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <FileCode2 className="size-4 text-muted-foreground" />
          <span>Content Editor</span>
        </span>
      }
      description="Write and format your article content"
      variant="default"
      minHeight="min-h-[480px]"
      padding="default"
      className="flex-1"
    >
      <div className="flex flex-1 flex-col gap-3">
        <Suspense
          fallback={
            <Skeleton className="min-h-[380px] w-full rounded-xl border border-border/70" />
          }
        >
          <LazyEditor
            variant="default"
            defaultValue={initialJson}
            minHeight={320}
            onChange={(data) => onContentChange?.(data.state)}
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
    </AdminContentCard>
  )
}
