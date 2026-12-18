import { AdminImageUploadField } from "@/admin"
import { Input } from "@/shared/ui/core/input"
import { Label } from "@/shared/ui/core/label"

interface PostEditorCoverSectionProps {
  title: string
  coverImage: string
  coverImageAlt: string
  onCoverImageChange: (url: string) => void
  onCoverImageAltChange: (alt: string) => void
}

export function PostEditorCoverSection({
  coverImage,
  coverImageAlt,
  onCoverImageChange,
  onCoverImageAltChange,
}: PostEditorCoverSectionProps) {
  return (
    <div className="space-y-3.5 rounded-xl border border-border/70 bg-muted/20 p-4">
      <AdminImageUploadField
        id="post-cover-image"
        label="Cover Image"
        value={coverImage}
        onChange={onCoverImageChange}
        variant="og"
        accept="image/png,image/jpeg,image/webp"
        mediaFolder="blog"
        hint="16:9 · PNG, JPG or WebP"
      />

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
    </div>
  )
}
