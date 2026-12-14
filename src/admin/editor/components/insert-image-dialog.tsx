/* eslint-disable react-hooks/set-state-in-effect */
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ImagePlus,
  Images,
  Link2,
  UploadCloud,
} from "lucide-react"
import { useEffect, useState } from "react"

import { useEditorAdapters } from "../context/editor-adapter-context"
import type {
  ImageAlign,
  ImagePayload,
  ImageSizePreset,
} from "../nodes/image-node"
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

interface InsertImageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onInsert: (payload: ImagePayload) => void
  mode?: "insert" | "edit"
  initialValues?: ImagePayload
}

const SIZE_OPTIONS: { label: string; value: ImageSizePreset }[] = [
  { label: "Small (320)", value: 320 },
  { label: "Medium (600)", value: 600 },
  { label: "Large (900)", value: 900 },
  { label: "Full Width", value: "full" },
]

export function InsertImageDialog({
  open,
  onOpenChange,
  onInsert,
  mode = "insert",
  initialValues,
}: InsertImageDialogProps) {
  const { onUploadImage, renderMediaPicker } = useEditorAdapters()
  const [tab, setTab] = useState<"upload" | "url">(
    onUploadImage ? "upload" : "url"
  )
  const [pickerOpen, setPickerOpen] = useState(false)
  const [url, setUrl] = useState(initialValues?.src ?? "")
  const [altText, setAltText] = useState(initialValues?.altText ?? "")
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
    setAltText(initialValues?.altText ?? "")
    setCaption(initialValues?.caption ?? "")
    setWidth(initialValues?.width ?? 600)
    setAlign(initialValues?.align ?? "center")
    setTab(initialValues?.src || !onUploadImage ? "url" : "upload")
  }, [open, initialValues, onUploadImage])

  const resetForm = () => {
    setUrl("")
    setAltText("")
    setCaption("")
    setWidth(600)
    setAlign("center")
  }

  const handleConfirm = () => {
    const cleanUrl = url.trim()
    if (!cleanUrl) return

    onInsert({
      src: cleanUrl,
      altText: altText.trim(),
      caption: caption.trim(),
      width,
      align,
    })
    resetForm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-4 sm:max-w-xl">
        <DialogHeader className="flex-row items-center gap-3 pr-8">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40">
            <ImagePlus className="size-4 text-primary" />
          </div>
          <div>
            <DialogTitle className="text-base">
              {mode === "edit" ? "Edit Image" : "Insert Image"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Upload local file to ImageKit or paste an image URL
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
                maxSizeMB={10}
                allowedMimes={["image/*"]}
                storageKey={null}
                dropzoneTitle="Drag & drop your image here, or browse files"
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
                  if (!altText) {
                    setAltText(
                      res.altText ?? item.name.replace(/\.[^/.]+$/, "")
                    )
                  }
                  return res.serverId ? { serverId: res.serverId } : undefined
                }}
              />
            </TabsContent>
          )}

          <TabsContent value="url" className="mt-0 space-y-2">
            <Label htmlFor="lexical-img-url" className="text-xs">
              Image URL
            </Label>
            <Input
              id="lexical-img-url"
              placeholder="https://ik.imagekit.io/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </TabsContent>
        </Tabs>

        {url.trim() && (
          <div className="relative overflow-hidden rounded-lg border border-border/70 bg-muted/20 p-2">
            <img
              src={url}
              alt={altText || "Preview"}
              className="mx-auto max-h-48 w-auto rounded-md object-contain"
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

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="lexical-img-alt" className="text-xs">
              Alt Text (Accessibility)
            </Label>
            <Input
              id="lexical-img-alt"
              placeholder="Describe image for screen readers..."
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lexical-img-caption" className="text-xs">
              Caption (Optional)
            </Label>
            <Input
              id="lexical-img-caption"
              placeholder="Caption under the image..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </div>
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
            <ImagePlus className="size-3.5" />
            <span>{mode === "edit" ? "Save Changes" : "Insert Image"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>

      {renderMediaPicker?.({
        open: pickerOpen,
        onOpenChange: setPickerOpen,
        value: url,
        onSelect: (asset) => {
          setUrl(asset.url)
          if (!altText && asset.altText) {
            setAltText(asset.altText)
          }
          setPickerOpen(false)
        },
      })}
    </Dialog>
  )
}
