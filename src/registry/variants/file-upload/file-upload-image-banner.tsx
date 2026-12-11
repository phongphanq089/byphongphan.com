import { AlertTriangle, ImagePlus, RefreshCw, Upload, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  CardMatrixSweep,
  DotMatrixProgress,
  FileStatusBadge,
  formatBytes,
  type SampleFileInput,
  type UploadFileItem,
  type UploadFileStatus,
  useFileUpload,
} from "@/registry/animated/file-upload"
import { Button } from "@/registry/ui/button"

const INITIAL_BANNER: UploadFileItem[] = [
  {
    id: "banner-preview",
    name: "brand-image.png",
    ext: "PNG",
    mime: "image/png",
    size: 1.4e6,
    tint: "#155EEF",
    status: "done",
    progress: 100,
    speedMBs: 0,
    previewUrl: "/brand-image.png",
  },
]

const SAMPLE_COVER: SampleFileInput = {
  name: "cover-studio-v2.png",
  mime: "image/png",
  size: 2.3e6,
  tint: "#079455",
}

export function FileUploadImageBanner() {
  const {
    queue,
    isDragging,
    lastError,
    clearValidation,
    getInputProps,
    getDropzoneProps,
    openFileDialog,
    addSamples,
    removeFile,
    retryFile,
  } = useFileUpload({
    initialFiles: INITIAL_BANNER,
    maxFiles: 1,
    maxSizeMB: 5,
    allowedMimes: ["image/*"],
    storageKey: null,
  })

  const current = queue[0]
  const isUploading =
    current?.status === "uploading" || current?.status === "processing"

  const [isSweeping, setIsSweeping] = useState(false)
  const prevStatusRef = useRef<UploadFileStatus | undefined>(current?.status)

  useEffect(() => {
    const prevStatus = prevStatusRef.current
    const nextStatus = current?.status
    prevStatusRef.current = nextStatus

    if (
      nextStatus === "done" &&
      !current?.restored &&
      (prevStatus === "uploading" || prevStatus === "processing")
    ) {
      setIsSweeping(true)
    } else if (!nextStatus) {
      setIsSweeping(false)
    }
  }, [current?.status, current?.restored])

  return (
    <div className="w-full max-w-lg space-y-2.5">
      <input {...getInputProps()} />

      {current ? (
        <div
          {...getDropzoneProps({ clickable: false })}
          className={`group relative overflow-hidden rounded-xl border bg-card p-3 transition-colors ${
            isDragging
              ? "border-violet-500 bg-violet-500/5"
              : "border-border/80"
          }`}
        >
          {isSweeping && (
            <CardMatrixSweep onComplete={() => setIsSweeping(false)} />
          )}
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-lg bg-muted">
            {current.previewUrl ? (
              <img
                src={current.previewUrl}
                alt={current.name}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted/60 px-4 text-center">
                <ImagePlus className="size-6 text-muted-foreground" />
                <span className="text-xs font-medium text-foreground">
                  {current.name}
                </span>
              </div>
            )}

            {/* Uploading overlay */}
            {isUploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 p-6 backdrop-blur-xs">
                <FileStatusBadge item={current} />
                <DotMatrixProgress
                  progress={current.progress}
                  status={current.status}
                  className="max-w-xs"
                />
              </div>
            )}

            {/* Top-right actions */}
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
              {current.status === "error" && (
                <button
                  type="button"
                  onClick={() => retryFile(current.id)}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border border-border/70 bg-background/90 px-2 text-[11px] font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-accent"
                >
                  <RefreshCw className="size-3" />
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={() => removeFile(current.id)}
                aria-label={`Remove ${current.name}`}
                className="flex size-7 cursor-pointer items-center justify-center rounded-sm border border-border/70 bg-background/90 text-foreground backdrop-blur-sm transition-colors hover:bg-rose-500 hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {/* Bottom metadata pill */}
            <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
              <span className="truncate rounded-sm border border-border/60 bg-background/90 px-2 py-1 text-[11px] font-medium text-foreground backdrop-blur-sm">
                {current.name} · {formatBytes(current.size)}
              </span>
              {!isUploading && <FileStatusBadge item={current} />}
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          {...getDropzoneProps()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              openFileDialog()
            }
          }}
          className={`flex aspect-16/9 w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isDragging
              ? "border-violet-500 bg-violet-500/5"
              : "border-border/80 bg-card hover:border-border hover:bg-muted/30"
          }`}
        >
          <div className="flex size-10 items-center justify-center rounded-lg border border-border/70 bg-muted/60 text-muted-foreground">
            <ImagePlus className="size-4.5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">
              Drop cover image or click to upload
            </p>
            <p className="text-[11px] text-muted-foreground">
              PNG, JPG, WebP up to 5 MB
            </p>
          </div>
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation()
              addSamples([SAMPLE_COVER])
            }}
          >
            <Upload className="size-3" />
            Use sample cover
          </Button>
        </div>
      )}

      {lastError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
        >
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="size-3.5 shrink-0" />
            {lastError.message}
          </span>
          <button
            type="button"
            onClick={clearValidation}
            aria-label="Dismiss error"
            className="cursor-pointer rounded-sm p-0.5 hover:bg-rose-500/15"
          >
            <X className="size-3" />
          </button>
        </div>
      )}
    </div>
  )
}

export default FileUploadImageBanner
