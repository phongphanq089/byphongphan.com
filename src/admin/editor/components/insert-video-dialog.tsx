/* eslint-disable react-hooks/set-state-in-effect */
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Film,
  Images,
  Link2,
  UploadCloud,
} from "lucide-react"
import { useEffect, useState } from "react"

import { useEditorAdapters } from "../context/editor-adapter-context"
import type { ImageAlign, ImageSizePreset } from "../nodes/image-node"
import type { VideoPayload } from "../nodes/video-node"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FileUpload,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../ui"
import { cn } from "../utils/cn"

interface InsertVideoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onInsert: (payload: VideoPayload) => void
  mode?: "insert" | "edit"
  initialValues?: VideoPayload
}

const SIZE_OPTIONS: { label: string; value: ImageSizePreset }[] = [
  { label: "Small (320)", value: 320 },
  { label: "Medium (600)", value: 600 },
  { label: "Large (900)", value: 900 },
  { label: "Full Width", value: "full" },
]

export function InsertVideoDialog({
  open,
  onOpenChange,
  onInsert,
  mode = "insert",
  initialValues,
}: InsertVideoDialogProps) {
  const { onUploadImage, renderMediaPicker } = useEditorAdapters()
  const [tab, setTab] = useState<"upload" | "url">(
    onUploadImage ? "upload" : "url"
  )
  const [pickerOpen, setPickerOpen] = useState(false)
  const [url, setUrl] = useState(initialValues?.src ?? "")
  const [caption, setCaption] = useState(initialValues?.caption ?? "")
  const [width, setWidth] = useState<ImageSizePreset>(
    initialValues?.width ?? 600
  )
  const [align, setAlign] = useState<ImageAlign>(
    initialValues?.align ?? "center"
  )

  useEffect(() => {
    if (!open) return
    setUrl(initialValues?.src ?? "")
    setCaption(initialValues?.caption ?? "")
    setWidth(initialValues?.width ?? 600)
    setAlign(initialValues?.align ?? "center")
    setTab(initialValues?.src || !onUploadImage ? "url" : "upload")
  }, [open, initialValues, onUploadImage])

  const handleConfirm = () => {
    const cleanUrl = url.trim()
    if (!cleanUrl) return

    onInsert({
      src: cleanUrl,
      caption: caption.trim(),
      width,
      align,
    })
    setUrl("")
    setCaption("")
    setWidth(600)
    setAlign("center")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-4 sm:max-w-xl">
        <DialogHeader className="flex-row items-center gap-3 pr-8">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40">
            <Film className="size-4 text-primary" />
          </div>
          <div>
            <DialogTitle className="text-base">
              {mode === "edit" ? "Edit Video" : "Insert Video"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Upload a video file or paste a direct video URL (.mp4, .webm)
            </DialogDescription>
          </div>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as "upload" | "url")}
          className="flex flex-col gap-3"
        >
          <div className="flex items-center gap-2">
            <TabsList
              className={cn(
                "grid flex-1",
                onUploadImage ? "grid-cols-2" : "grid-cols-1"
              )}
            >
              {onUploadImage && (
                <TabsTrigger value="upload" className="gap-1.5 text-xs">
                  <UploadCloud className="size-3.5" />
                  <span>Upload File</span>
                </TabsTrigger>
              )}
              <TabsTrigger value="url" className="gap-1.5 text-xs">
                <Link2 className="size-3.5" />
                <span>Web URL</span>
              </TabsTrigger>
            </TabsList>

            {renderMediaPicker && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 shrink-0 gap-1.5 text-xs"
                onClick={() => setPickerOpen(true)}
              >
                <Images className="size-3.5" />
                <span>Media Library</span>
              </Button>
            )}
          </div>

          {onUploadImage && (
            <TabsContent value="upload" className="mt-0">
              <FileUpload
                maxFiles={1}
                maxSizeMB={50}
                allowedMimes={["video/*"]}
                storageKey={null}
                dropzoneTitle="Drag & drop your video here, or browse files"
                onRevert={async () => {
                  setUrl("")
                }}
                onUpload={async ({ item, signal, onProgress }) => {
                  if (!item.rawFile) return
                  const res = await onUploadImage(item.rawFile, {
                    signal,
                    onProgress,
                  })
                  setUrl(res.url)
                  return res.serverId ? { serverId: res.serverId } : undefined
                }}
              />
            </TabsContent>
          )}

          <TabsContent value="url" className="mt-0 space-y-2">
            <Label htmlFor="lexical-video-url" className="text-xs">
              Video URL
            </Label>
            <Input
              id="lexical-video-url"
              placeholder="https://ik.imagekit.io/.../demo.mp4"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </TabsContent>
        </Tabs>

        {url.trim() && (
          <div className="relative overflow-hidden rounded-lg border border-border/70 bg-muted/20 p-2">
            <video
              src={url}
              controls
              playsInline
              preload="metadata"
              className="mx-auto max-h-48 w-auto rounded-md bg-black"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setUrl("")}
              className="absolute top-3 right-3 h-7 px-2 text-xs"
            >
              Change
            </Button>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="lexical-video-caption" className="text-xs">
            Caption (Optional)
          </Label>
          <Input
            id="lexical-video-caption"
            placeholder="Caption under the video..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs text-muted-foreground">Size:</span>
            {SIZE_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => setWidth(opt.value)}
                className={cn(
                  "rounded-md px-2 py-1 text-xs transition-colors",
                  width === opt.value
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <span className="mr-1 text-xs text-muted-foreground">Align:</span>
            {(
              [
                { value: "left", icon: AlignLeft },
                { value: "center", icon: AlignCenter },
                { value: "right", icon: AlignRight },
              ] as const
            ).map(({ value, icon: Icon }) => (
              <Button
                key={value}
                type="button"
                variant={align === value ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => setAlign(value)}
              >
                <Icon className="size-3.5" />
              </Button>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!url.trim()}
            onClick={handleConfirm}
            className="gap-1.5"
          >
            <Film className="size-3.5" />
            <span>{mode === "edit" ? "Save Changes" : "Insert Video"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>

      {renderMediaPicker?.({
        open: pickerOpen,
        onOpenChange: setPickerOpen,
        value: url,
        allowedKinds: ["video"],
        onSelect: (asset) => {
          setUrl(asset.url)
          setPickerOpen(false)
        },
      })}
    </Dialog>
  )
}
