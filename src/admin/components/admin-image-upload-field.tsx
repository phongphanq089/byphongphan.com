import { ImageIcon, Images, Loader2, Upload, X } from "lucide-react"
import { type ChangeEvent, type DragEvent, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  FileUpload,
  Label,
  macToast,
} from "@/shared/ui"

import type { MediaFolder } from "../features/media/types"
import {
  uploadedResultToMediaAsset,
  uploadToImageKit,
} from "../features/media/upload-imagekit"
import { useMediaLibraryStore } from "../store/media-library-store"
import { AdminMediaPickerDialog } from "./admin-media-picker-dialog"

export interface AdminImageUploadFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
  accept?: string
  variant?: "og" | "compact"
  previewTheme?: "default" | "dark"
  enableMediaPicker?: boolean
  mediaFolder?: MediaFolder
  className?: string
}

function getFileLabel(value: string): string {
  if (!value) return ""
  if (value.startsWith("blob:")) return "Local file (preview)"
  const clean = value.split("?")[0]
  const parts = clean.split("/")
  return parts[parts.length - 1] || value
}

export function AdminImageUploadField({
  id,
  label,
  value,
  onChange,
  hint = "PNG, JPG, WebP or SVG",
  accept = "image/*",
  variant = "compact",
  previewTheme = "default",
  enableMediaPicker = true,
  mediaFolder,
  className,
}: AdminImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const addAssets = useMediaLibraryStore((state) => state.addAssets)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [hasImageError, setHasImageError] = useState(false)

  const handleFile = async (file: File | undefined) => {
    if (!file || isUploading) return

    setIsUploading(true)
    const uploaded = await macToast.promise(
      uploadToImageKit(file, mediaFolder),
      {
        loading: {
          title: "Uploading to ImageKit...",
          subtitle: file.name,
          description: "Securing upload signature and transferring file.",
        },
        success: (res) => ({
          title: "Upload Completed",
          subtitle: res.name,
          description: "Image uploaded to ImageKit CDN.",
        }),
        error: (err) => ({
          title: "Upload Failed",
          subtitle: file.name,
          description:
            err instanceof Error
              ? err.message
              : "Could not upload file to ImageKit.",
        }),
      }
    )

    setIsUploading(false)
    if (!uploaded) return

    const baseTitle = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())

    addAssets([
      {
        id: uploaded.fileId,
        name: baseTitle,
        fileName: uploaded.name,
        kind: "image",
        mimeType: file.type || "image/*",
        folder: mediaFolder ?? "blog",
        url: uploaded.url,
        thumbnailUrl: uploaded.thumbnailUrl ?? uploaded.url,
        sizeBytes: uploaded.size,
        width: uploaded.width,
        height: uploaded.height,
        altText: baseTitle,
        usedInCount: 0,
        createdAt: new Date().toISOString(),
      },
    ])

    setFileName(uploaded.name)
    setHasImageError(false)
    onChange(uploaded.url)
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFile(e.target.files?.[0])
    e.target.value = ""
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    void handleFile(e.dataTransfer.files?.[0])
  }

  const handleClear = () => {
    setFileName(null)
    setHasImageError(false)
    onChange("")
  }

  const displayName = fileName ?? getFileLabel(value)

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-xs">
          {label}
        </Label>
        {hint && (
          <span className="text-[11px] text-muted-foreground">{hint}</span>
        )}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="sr-only"
      />

      {variant === "og" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "overflow-hidden rounded-xl border transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border/80 bg-muted/20"
          )}
        >
          {value ? (
            <div className="space-y-3 p-3">
              <div className="relative aspect-[1.91/1] w-full overflow-hidden rounded-lg border border-border/70 bg-muted/40">
                {!hasImageError ? (
                  <img
                    src={value}
                    alt={label}
                    onError={() => setHasImageError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
                    <ImageIcon className="size-7 opacity-50" />
                    <span className="font-mono text-[11px]">{value}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 truncate font-mono text-[11px] text-muted-foreground">
                  {displayName}
                </span>
                <div className="flex items-center gap-1.5">
                  {enableMediaPicker && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1.5 px-2.5 text-xs"
                      onClick={() => setPickerOpen(true)}
                    >
                      <Images className="size-3" />
                      <span>From Media</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploading}
                    className="h-7 gap-1.5 px-2.5 text-xs"
                    onClick={() => setUploadDialogOpen(true)}
                  >
                    {isUploading ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Upload className="size-3" />
                    )}
                    <span>{isUploading ? "Uploading..." : "Replace File"}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={handleClear}
                    aria-label={`Remove ${label}`}
                    className="size-7 text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex w-full flex-col items-center justify-center gap-3 border-dashed px-4 py-7 text-center">
              <div className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-xs">
                <Upload className="size-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-foreground">
                  Upload a new file or reuse from Media Library
                </p>
                <p className="text-[11px] text-muted-foreground">{hint}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {enableMediaPicker && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-8 gap-1.5 px-3 text-xs"
                    onClick={() => setPickerOpen(true)}
                  >
                    <Images className="size-3.5" />
                    <span>Choose from Media</span>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploading}
                  className="h-8 gap-1.5 px-3 text-xs"
                  onClick={() => setUploadDialogOpen(true)}
                >
                  {isUploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  <span>{isUploading ? "Uploading..." : "Upload File"}</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex items-center gap-3 rounded-xl border p-2.5 transition-colors",
            value
              ? "border-border/80 bg-muted/20"
              : "border-dashed border-border/80 bg-muted/10",
            isDragging && "border-primary bg-primary/5"
          )}
        >
          <div
            className={cn(
              "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70",
              previewTheme === "dark" ? "bg-zinc-950" : "bg-background"
            )}
          >
            {value && !hasImageError ? (
              <img
                src={value}
                alt={label}
                onError={() => setHasImageError(true)}
                className="size-7 object-contain"
              />
            ) : (
              <ImageIcon className="size-4 text-muted-foreground/60" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            {value ? (
              <>
                <p className="truncate font-mono text-xs font-medium text-foreground">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  Ready for upload
                </p>
              </>
            ) : (
              <>
                <p className="text-xs font-medium text-foreground">
                  No file selected
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  Drop file here or click Upload
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {enableMediaPicker && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 px-2.5 text-xs"
                onClick={() => setPickerOpen(true)}
                title="Choose from Media Library"
              >
                <Images className="size-3" />
                <span className="hidden sm:inline">Media</span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              className="h-8 gap-1.5 px-2.5 text-xs"
              onClick={() => setUploadDialogOpen(true)}
            >
              {isUploading ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Upload className="size-3" />
              )}
              <span>
                {isUploading ? "Uploading..." : value ? "Change" : "Upload"}
              </span>
            </Button>
            {value && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={handleClear}
                aria-label={`Remove ${label}`}
                className="size-8 text-muted-foreground hover:text-destructive"
              >
                <X className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      )}

      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="overflow-hidden sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload {label}</DialogTitle>
            <DialogDescription>
              Upload an image directly to ImageKit CDN.
            </DialogDescription>
          </DialogHeader>

          <FileUpload
            className="w-full min-w-0"
            storageKey={null}
            maxFiles={1}
            maxSizeMB={10}
            allowedMimes={accept
              .split(",")
              .map((part) => part.trim())
              .filter(Boolean)}
            dropzoneTitle="Drop image here or click to browse"
            onUpload={async ({ item, signal, onProgress }) => {
              if (!item.rawFile) {
                throw new Error("Missing file payload")
              }
              const uploaded = await uploadToImageKit(item.rawFile, {
                folder: mediaFolder,
                signal,
                onProgress,
              })
              onProgress(100, item.speedMBs || 1)
              const asset = uploadedResultToMediaAsset(
                uploaded,
                item.rawFile,
                mediaFolder ?? "blog"
              )
              addAssets([asset])
              setFileName(uploaded.name)
              setHasImageError(false)
              onChange(uploaded.url)
              setUploadDialogOpen(false)
              return { serverId: uploaded.fileId }
            }}
          />
        </DialogContent>
      </Dialog>

      {enableMediaPicker && (
        <AdminMediaPickerDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          value={value}
          allowedKinds={["image"]}
          defaultFolder={mediaFolder}
          onSelect={(asset) => {
            setFileName(asset.fileName)
            setHasImageError(false)
            onChange(asset.url)
          }}
        />
      )}
    </div>
  )
}
