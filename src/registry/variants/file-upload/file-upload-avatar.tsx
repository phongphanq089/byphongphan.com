import { CircleUserRound, X } from "lucide-react"

import { useFileUpload } from "@/registry/animated/file-upload"
import { Button } from "@/registry/ui/button"
import { macToast } from "@/registry/animated/macos-toast"

export function FileUploadAvatar() {
  const basic = useFileUpload({
    maxFiles: 1,
    maxSizeMB: 2,
    allowedMimes: ["image/*"],
    storageKey: null,
    onReject: (rejection) => {
      macToast.error("Upload rejected", {
        description: rejection.message,
      })
    },
  })

  const avatar = useFileUpload({
    maxFiles: 1,
    maxSizeMB: 2,
    allowedMimes: ["image/*"],
    storageKey: null,
    onReject: (rejection) => {
      macToast.error("Upload rejected", {
        description: rejection.message,
      })
    },
  })

  const basicFile = basic.queue[0]
  const avatarFile = avatar.queue[0]

  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-6 sm:grid-cols-2">
      {/* Basic Image Uploader */}
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card p-6">
        <input {...basic.getInputProps()} />
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-muted/50 text-muted-foreground">
            {basicFile?.previewUrl ? (
              <img
                src={basicFile.previewUrl}
                alt={basicFile.name}
                className="size-full object-cover"
              />
            ) : (
              <CircleUserRound className="size-4.5" />
            )}
          </div>

          {basicFile ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => basic.removeFile(basicFile.id)}
            >
              Remove
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={basic.openFileDialog}>
              Upload image
            </Button>
          )}
        </div>
        <span className="text-[11px] text-muted-foreground">
          {basic.lastError?.message ?? "Basic image uploader"}
        </span>
      </div>

      {/* Avatar Upload Button */}
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card p-6">
        <input {...avatar.getInputProps()} />
        <div className="relative">
          <button
            type="button"
            onClick={avatar.openFileDialog}
            aria-label="Upload avatar"
            className="flex size-16 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-muted/50 text-muted-foreground transition-colors hover:border-border hover:bg-muted"
          >
            {avatarFile?.previewUrl ? (
              <img
                src={avatarFile.previewUrl}
                alt={avatarFile.name}
                className="size-full object-cover"
              />
            ) : (
              <CircleUserRound className="size-5" />
            )}
          </button>

          {avatarFile && (
            <button
              type="button"
              onClick={() => avatar.removeFile(avatarFile.id)}
              aria-label="Remove avatar"
              className="absolute -top-1.5 -right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-foreground shadow-xs hover:bg-rose-500 hover:text-white"
            >
              <X className="size-3" />
            </button>
          )}
        </div>
        <span className="text-[11px] text-muted-foreground">
          {avatar.lastError?.message ?? "Avatar upload button"}
        </span>
      </div>
    </div>
  )
}

export default FileUploadAvatar
