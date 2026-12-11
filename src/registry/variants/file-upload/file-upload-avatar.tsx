import { CircleUserRound, Loader2, Upload, X } from "lucide-react"

import {
  formatBytes,
  OdometerRoll,
  useFileUpload,
} from "@/registry/animated/file-upload"
import { macToast } from "@/registry/animated/macos-toast"
import { Button } from "@/registry/ui/button"

export function FileUploadAvatar() {
  const handleReject = (rejection: { message: string }) => {
    macToast.error("Upload rejected", {
      description: rejection.message,
    })
  }

  const basic = useFileUpload({
    maxFiles: 1,
    maxSizeMB: 2,
    allowedMimes: ["image/*"],
    storageKey: null,
    onReject: handleReject,
  })

  const avatar = useFileUpload({
    maxFiles: 1,
    maxSizeMB: 2,
    allowedMimes: ["image/*"],
    storageKey: null,
    onReject: handleReject,
  })

  const basicFile = basic.queue[0]
  const avatarFile = avatar.queue[0]
  const isBasicBusy =
    basicFile?.status === "uploading" || basicFile?.status === "processing"
  const isAvatarBusy =
    avatarFile?.status === "uploading" || avatarFile?.status === "processing"

  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Basic Image Uploader */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-border/80 bg-card p-5">
        <input {...basic.getInputProps()} />

        <div className="flex w-full items-center justify-center gap-3 pt-2">
          <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-muted/50 text-muted-foreground">
            {basicFile?.previewUrl ? (
              <img
                src={basicFile.previewUrl}
                alt={basicFile.name}
                className="size-full object-cover"
              />
            ) : (
              <CircleUserRound className="size-5" />
            )}
            {isBasicBusy && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/75 backdrop-blur-xs">
                <Loader2 className="size-4 animate-spin text-violet-500" />
              </div>
            )}
          </div>

          {basicFile ? (
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="truncate text-xs font-semibold text-foreground">
                {basicFile.name}
              </p>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {isBasicBusy ? (
                    <OdometerRoll value={basicFile.progress} />
                  ) : (
                    formatBytes(basicFile.size)
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => basic.removeFile(basicFile.id)}
                  className="cursor-pointer text-[11px] font-medium text-rose-500 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <Button type="button" size="sm" onClick={basic.openFileDialog}>
              <Upload className="size-3.5" />
              Upload image
            </Button>
          )}
        </div>

        <span
          className={`text-center text-[11px] ${
            basic.lastError ? "text-rose-500" : "text-muted-foreground"
          }`}
        >
          {basic.lastError?.message ?? "Max 2 MB · PNG, JPG, WebP"}
        </span>
      </div>

      {/* Avatar Dropzone Button */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-border/80 bg-card p-5">
        <input {...avatar.getInputProps()} />

        <div className="relative pt-1">
          <div
            role="button"
            tabIndex={0}
            {...avatar.getDropzoneProps()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                avatar.openFileDialog()
              }
            }}
            aria-label="Upload avatar"
            className={`relative flex size-16 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              avatar.isDragging
                ? "border-violet-500 bg-violet-500/10 text-violet-500"
                : "border-border/80 bg-muted/50 text-muted-foreground hover:border-border hover:bg-muted"
            }`}
          >
            {avatarFile?.previewUrl ? (
              <img
                src={avatarFile.previewUrl}
                alt={avatarFile.name}
                className="size-full object-cover"
              />
            ) : (
              <CircleUserRound className="size-5.5" />
            )}

            {isAvatarBusy && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 text-[11px] font-semibold text-violet-500 backdrop-blur-xs">
                <OdometerRoll value={avatarFile.progress} />
              </div>
            )}
          </div>

          {avatarFile && (
            <button
              type="button"
              onClick={() => avatar.removeFile(avatarFile.id)}
              aria-label="Remove avatar"
              className="absolute -top-0.5 -right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-sm border border-border bg-background text-foreground shadow-xs hover:bg-rose-500 hover:text-white"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        <span
          className={`text-center text-[11px] ${
            avatar.lastError ? "text-rose-500" : "text-muted-foreground"
          }`}
        >
          {avatar.lastError?.message ?? "Drop or click avatar (2 MB max)"}
        </span>
      </div>
    </div>
  )
}

export default FileUploadAvatar
