import { X } from "lucide-react"

import {
  FileTypeIcon,
  formatBytes,
  type UploadFileItem,
  useFileUpload,
} from "@/registry/animated/file-upload"
import { Button } from "@/registry/ui/button"

const INITIAL_CARDS: UploadFileItem[] = [
  {
    id: "card-zip",
    name: "intro.zip",
    ext: "ZIP",
    mime: "application/zip",
    size: 246950,
    tint: "#F79009",
    status: "done",
    progress: 100,
    speedMBs: 0,
  },
  {
    id: "card-img",
    name: "og-image.png",
    ext: "PNG",
    mime: "image/png",
    size: 1460000,
    tint: "#079455",
    status: "done",
    progress: 100,
    speedMBs: 0,
    previewUrl: "/og-image.png",
  },
  {
    id: "card-audio",
    name: "audio.mp3",
    ext: "MP3",
    mime: "audio/mpeg",
    size: 1460000,
    tint: "#7A5AF8",
    status: "done",
    progress: 100,
    speedMBs: 0,
  },
]

export function FileUploadCardGrid() {
  const { queue, stats, getInputProps, openFileDialog, removeFile, clearAll } =
    useFileUpload({
      initialFiles: INITIAL_CARDS,
      maxFiles: 6,
      maxSizeMB: 10,
      storageKey: null,
    })

  return (
    <div className="w-full max-w-xl space-y-3 rounded-2xl border border-dashed border-border/80 bg-card p-4">
      <input {...getInputProps()} />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">
          Files ({stats.total})
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={openFileDialog}
          >
            Add files
          </Button>
          {queue.length > 0 && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={clearAll}
            >
              Remove all
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {queue.map((item) => (
          <div
            key={item.id}
            className="relative flex flex-col overflow-hidden rounded-xl border border-border/70 bg-background"
          >
            <button
              type="button"
              onClick={() => removeFile(item.id)}
              aria-label={`Remove ${item.name}`}
              className="absolute top-2 right-2 z-10 flex size-6 cursor-pointer items-center justify-center rounded-md border border-border/70 bg-background/90 text-foreground shadow-xs transition-colors hover:bg-rose-500 hover:text-white"
            >
              <X className="size-3" />
            </button>

            <div className="flex aspect-4/3 items-center justify-center bg-muted/40">
              {item.previewUrl ? (
                <img
                  src={item.previewUrl}
                  alt={item.name}
                  className="size-full object-cover"
                />
              ) : (
                <FileTypeIcon file={item} size={36} showPreview={false} />
              )}
            </div>

            <div className="border-t border-border/60 p-2.5">
              <p className="truncate text-xs font-semibold text-foreground">
                {item.name}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {item.status === "uploading"
                  ? `${item.progress}%`
                  : formatBytes(item.size)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FileUploadCardGrid
