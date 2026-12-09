import { ImagePlus, X } from "lucide-react"

import {
  formatBytes,
  type UploadFileItem,
  useFileUpload,
} from "@/registry/animated/file-upload"

const INITIAL_BANNER: UploadFileItem[] = [
  {
    id: "banner-preview",
    name: "og-image.png",
    ext: "PNG",
    mime: "image/png",
    size: 1.4e6,
    tint: "#155EEF",
    status: "done",
    progress: 100,
    speedMBs: 0,
    previewUrl: "/og-image.png",
  },
]

export function FileUploadImageBanner() {
  const {
    queue,
    isDragging,
    lastError,
    getInputProps,
    getDropzoneProps,
    removeFile,
  } = useFileUpload({
    initialFiles: INITIAL_BANNER,
    maxFiles: 1,
    maxSizeMB: 5,
    allowedMimes: ["image/*"],
    storageKey: null,
  })

  const current = queue[0]

  return (
    <div className="w-full max-w-lg space-y-2">
      <input {...getInputProps()} />

      {current ? (
        <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card p-3">
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-xl bg-muted">
            {current.previewUrl ? (
              <img
                src={current.previewUrl}
                alt={current.name}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                {current.name}
              </div>
            )}

            <span className="absolute bottom-2.5 left-2.5 rounded-md bg-background/85 px-2 py-1 text-[11px] font-medium text-foreground backdrop-blur-sm">
              {current.name} · {formatBytes(current.size)}
            </span>

            <button
              type="button"
              onClick={() => removeFile(current.id)}
              aria-label={`Remove ${current.name}`}
              className="absolute top-2.5 right-2.5 flex size-7 cursor-pointer items-center justify-center rounded-md border border-border/60 bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:bg-rose-500 hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          {...getDropzoneProps()}
          className={`flex aspect-16/9 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border/80 bg-card hover:border-border hover:bg-muted/30"
          }`}
        >
          <div className="flex size-10 items-center justify-center rounded-xl border border-border/70 bg-muted/60 text-muted-foreground">
            <ImagePlus className="size-4.5" />
          </div>
          <p className="text-xs font-medium text-foreground">
            Drop cover image or click to upload
          </p>
          <p className="text-[11px] text-muted-foreground">
            PNG, JPG, WebP up to 5 MB
          </p>
        </div>
      )}

      {lastError && (
        <p className="text-xs text-rose-500">{lastError.message}</p>
      )}
    </div>
  )
}

export default FileUploadImageBanner
