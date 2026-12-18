import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"

import { AdminErrorState, AdminUnsavedBar } from "@/admin"
import { macToast } from "@/shared/ui/animation/macos-toast"

import {
  buildPreviewPost,
  createInitialEditorValues,
  type PostEditorFormValues,
  slugifyTitle,
} from "./components/editor/post-editor.utils"
import { PostEditorContentFrame } from "./components/editor/post-editor-content-frame"
import { PostEditorHeader } from "./components/editor/post-editor-header"
import { PostEditorHeadlineCard } from "./components/editor/post-editor-headline-card"
import { PostEditorLoadingSkeleton } from "./components/editor/post-editor-loading-skeleton"
import { PostEditorMetadataSidebar } from "./components/editor/post-editor-metadata-sidebar"
import { PostEditorNotFound } from "./components/editor/post-editor-not-found"
import { PostPreviewDialog } from "./components/post-preview-dialog"
import type {
  AdminCategory,
  AdminPost,
  AdminPostGroup,
  AdminTag,
  PostStatus,
} from "./types"
import {
  useCreatePostMutation,
  usePostEditorQuery,
  useUpdatePostMutation,
} from "./use-posts"

export interface AdminPostEditorLayoutProps {
  mode: "create" | "edit"
  postId?: string
}

export function AdminPostEditorLayout({
  mode,
  postId,
}: AdminPostEditorLayoutProps) {
  const isEdit = mode === "edit"
  const { data, isPending, isFetching, isError, error, refetch } =
    usePostEditorQuery(isEdit ? postId : undefined)

  if (isPending) {
    return <PostEditorLoadingSkeleton />
  }

  if (isError) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminErrorState
          title="Failed to load article editor"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  const existingPost = data?.post ?? null
  if (isEdit && !existingPost) {
    return <PostEditorNotFound postId={postId} />
  }

  return (
    <PostEditorContent
      key={existingPost?.id ?? "new-post"}
      isEdit={isEdit}
      existingPost={existingPost}
      categories={data?.categories ?? []}
      availableTags={data?.tags ?? []}
      groups={data?.groups ?? []}
    />
  )
}

interface PostEditorContentProps {
  isEdit: boolean
  existingPost: AdminPost | null
  categories: AdminCategory[]
  availableTags: AdminTag[]
  groups: AdminPostGroup[]
}

function PostEditorContent({
  isEdit,
  existingPost,
  categories,
  availableTags,
  groups,
}: PostEditorContentProps) {
  const navigate = useNavigate()
  const createPostMutation = useCreatePostMutation()
  const updatePostMutation = useUpdatePostMutation()

  const [values, setValues] = useState<PostEditorFormValues>(() =>
    createInitialEditorValues(existingPost)
  )
  const [isSlugLocked, setIsSlugLocked] = useState(isEdit)
  const [isDirty, setIsDirty] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [discardCount, setDiscardCount] = useState(0)

  const handleDiscard = () => {
    setValues(createInitialEditorValues(existingPost))
    setIsSlugLocked(isEdit)
    setIsDirty(false)
    setSavedNotice(null)
    setDiscardCount((prev) => prev + 1)
  }

  const isSaving = createPostMutation.isPending || updatePostMutation.isPending

  const updateField = <K extends keyof PostEditorFormValues>(
    field: K,
    value: PostEditorFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    setIsDirty(true)
    setSavedNotice(null)
  }

  const handleTitleChange = (nextTitle: string) => {
    setValues((prev) => ({
      ...prev,
      title: nextTitle,
      slug: !isSlugLocked ? slugifyTitle(nextTitle) : prev.slug,
    }))
    setIsDirty(true)
    setSavedNotice(null)
  }

  const handleSaveAction = async (targetStatus: PostStatus) => {
    if (isSaving) return

    const payload = {
      title: values.title.trim(),
      slug: values.slug.trim(),
      excerpt: values.excerpt.trim(),
      coverImage: values.coverImage.trim(),
      coverImageAlt: values.coverImageAlt.trim(),
      groupId: values.groupId,
      groupOrder: values.groupOrder,
      status: targetStatus,
      publishedAt: values.publishedAt,
      readTime: values.readTime,
      isFeatured: values.isFeatured,
      categoryIds: values.categoryIds,
      tagIds: values.tags.map((t) => t.id),
      content: values.content,
    }

    if (isEdit && existingPost) {
      const updated = await macToast.promise(
        updatePostMutation.mutateAsync({
          id: existingPost.id,
          ...payload,
        }),
        {
          loading: {
            title: "Saving Article...",
            subtitle: payload.title || "Untitled",
            description: "Updating article in Neon DB.",
          },
          success: {
            title:
              targetStatus === "published"
                ? "Article Published"
                : "Draft Saved",
            subtitle: payload.title,
            description: "Changes have been saved.",
          },
          error: (err) => ({
            title: "Save Failed",
            subtitle: "Validation / Server",
            description:
              err instanceof Error ? err.message : "Could not save article.",
          }),
        }
      )

      if (updated) {
        setValues((prev) => ({ ...prev, status: targetStatus }))
        setIsDirty(false)
        setSavedNotice(
          targetStatus === "published" ? "Published" : "Saved draft"
        )
        window.setTimeout(() => setSavedNotice(null), 2200)
      }
      return
    }

    const created = await macToast.promise(
      createPostMutation.mutateAsync(payload),
      {
        loading: {
          title: "Creating Article...",
          subtitle: payload.title || "Untitled",
          description: "Saving new article to Neon DB.",
        },
        success: {
          title:
            targetStatus === "published"
              ? "Article Published"
              : "Draft Created",
          subtitle: payload.title,
          description: "Article saved to database.",
        },
        error: (err) => ({
          title: "Create Failed",
          subtitle: "Validation / Server",
          description:
            err instanceof Error ? err.message : "Could not create article.",
        }),
      }
    )

    if (created) {
      setIsDirty(false)
      void navigate({
        to: "/admin/posts/$postId",
        params: { postId: created.id },
      })
    }
  }

  const previewPost = buildPreviewPost(values, existingPost, categories, groups)

  return (
    <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
      <PostEditorHeader
        isEdit={isEdit}
        status={values.status}
        isDirty={isDirty}
        isSaving={isSaving}
        savedNotice={savedNotice}
        onOpenPreview={() => setPreviewOpen(true)}
        onSaveDraft={() => void handleSaveAction("draft")}
        onPublish={() => void handleSaveAction("published")}
      />

      <div className="grid flex-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          <PostEditorHeadlineCard
            values={values}
            isSlugLocked={isSlugLocked}
            onToggleSlugLock={() => setIsSlugLocked((prev) => !prev)}
            onTitleChange={handleTitleChange}
            onFieldChange={updateField}
          />

          <PostEditorContentFrame
            key={discardCount}
            content={values.content}
            onContentChange={(nextContent) =>
              updateField("content", nextContent)
            }
          />
        </div>

        <PostEditorMetadataSidebar
          values={values}
          categories={categories}
          availableTags={availableTags}
          groups={groups}
          onChange={updateField}
        />
      </div>

      <AdminUnsavedBar
        visible={isDirty || isSaving}
        isSaving={isSaving}
        label={
          isEdit
            ? "You have unsaved article changes"
            : "New article not saved yet"
        }
        saveLabel={
          values.status === "published" ? "Save & Publish" : "Save Draft"
        }
        onDiscard={handleDiscard}
        onSave={() => void handleSaveAction(values.status)}
      />

      <PostPreviewDialog
        post={previewOpen ? previewPost : null}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        onEdit={() => setPreviewOpen(false)}
        onChangeStatus={(_, status) => updateField("status", status)}
        onToggleFeatured={() => updateField("isFeatured", !values.isFeatured)}
      />
    </div>
  )
}
