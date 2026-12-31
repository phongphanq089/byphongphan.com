import { Link } from "@tanstack/react-router"
import { ArrowLeft, Check, Eye, Save, Send } from "lucide-react"

import { AdminPageHeader } from "@/admin"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"

import type { PostStatus } from "../../types"
import { PostStatusBadge } from "../post-status-badge"

interface PostEditorHeaderProps {
  isEdit: boolean
  status: PostStatus
  isDirty: boolean
  isSaving?: boolean
  savedNotice: string | null
  onOpenPreview: () => void
  onSaveDraft: () => void
  onPublish: () => void
}

export function PostEditorHeader({
  isEdit,
  status,
  isDirty,
  isSaving = false,
  savedNotice,
  onOpenPreview,
  onSaveDraft,
  onPublish,
}: PostEditorHeaderProps) {
  return (
    <AdminPageHeader
      title={isEdit ? "Edit Article" : "New Article"}
      description={
        isEdit
          ? "Update article metadata, taxonomy, cover media, and publishing settings."
          : "Compose a new blog post and configure its metadata."
      }
      badge={
        <div className="flex flex-wrap items-center gap-1.5">
          <PostStatusBadge status={status} />
          {isDirty && (
            <Badge
              variant="outline"
              size="sm"
              shape="pill"
              className="font-mono text-[11px]"
            >
              Unsaved
            </Badge>
          )}
          {savedNotice && (
            <Badge
              variant="success"
              size="sm"
              shape="pill"
              className="gap-1 font-mono text-[11px]"
            >
              <Check className="size-3" />
              <span>{savedNotice}</span>
            </Badge>
          )}
        </div>
      }
      breadcrumbs={[
        { label: "Admin", href: "/admin" },
        { label: "Content & Blog" },
        { label: "Posts", href: "/admin/posts" },
        { label: isEdit ? "Edit" : "New" },
      ]}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <Link to="/admin/posts">
              <ArrowLeft className="size-3.5" />
              <span>Back to Posts</span>
            </Link>
          </Button>

          <span className="hidden h-5 w-px bg-border/70 sm:block" />

          <div className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-border/70 bg-muted/30 p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onOpenPreview}
              className="h-7 gap-1.5 px-2.5 text-xs"
            >
              <Eye className="size-3.5" />
              <span>Preview</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={onSaveDraft}
              className="h-7 gap-1.5 px-2.5 text-xs"
            >
              <Save className="size-3.5" />
              <span>{isSaving ? "Saving..." : "Save Draft"}</span>
            </Button>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={isSaving}
            onClick={onPublish}
            className="h-8 gap-1.5 px-3 text-xs"
          >
            <Send className="size-3.5" />
            <span>{isEdit ? "Update" : "Publish"}</span>
          </Button>
        </div>
      }
    />
  )
}
