import { Images, X } from "lucide-react"
import { useState } from "react"

import { AdminMediaPickerDialog, AdminMediaThumbnail } from "@/admin"
import { Button, Input, Label } from "@/shared/ui"

interface PostEditorCoverSectionProps {
  title: string
  coverImage: string
  coverImageAlt: string
  onCoverImageChange: (url: string) => void
  onCoverImageAltChange: (alt: string) => void
}

export function PostEditorCoverSection({
  title,
  coverImage,
  coverImageAlt,
  onCoverImageChange,
  onCoverImageAltChange,
}: PostEditorCoverSectionProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  return (
    <div className="space-y-3.5 rounded-xl border border-border/70 bg-muted/20 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-foreground">Cover Image</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setPickerOpen(true)}
          className="h-7 gap-1.5 px-2.5 text-[11px]"
        >
          <Images className="size-3" />
          <span>Choose from Media</span>
        </Button>
      </div>

      <AdminMediaThumbnail
        src={coverImage || null}
        alt={coverImageAlt || null}
        title={title || "Article cover preview"}
        className="aspect-[16/9] w-full rounded-lg"
        iconClassName="size-8"
      />

      <div className="space-y-1.5">
        <Label htmlFor="post-cover-url" className="text-xs">
          ImageKit URL
        </Label>
        <div className="flex items-center gap-1.5">
          <Input
            id="post-cover-url"
            value={coverImage}
            onChange={(e) => onCoverImageChange(e.target.value)}
            placeholder="https://ik.imagekit.io/... or /og-image.png"
            className="font-mono text-xs"
          />
          {coverImage && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onCoverImageChange("")}
              aria-label="Clear cover image"
              className="shrink-0"
            >
              <X className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="post-cover-alt" className="text-xs">
          Alt Text
        </Label>
        <Input
          id="post-cover-alt"
          value={coverImageAlt}
          onChange={(e) => onCoverImageAltChange(e.target.value)}
          placeholder="Accessible image description..."
          className="text-xs"
        />
      </div>

      <AdminMediaPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        value={coverImage}
        allowedKinds={["image"]}
        defaultFolder="blog"
        onSelect={(asset) => {
          onCoverImageChange(asset.url)
          if (!coverImageAlt.trim() && asset.altText) {
            onCoverImageAltChange(asset.altText)
          }
        }}
      />
    </div>
  )
}
