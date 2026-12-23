import { Link, useNavigate } from "@tanstack/react-router"
import {
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table"
import {
  Archive,
  CheckCircle2,
  FileEdit,
  FileText,
  Plus,
  RotateCcw,
  SearchX,
  Trash2,
} from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import {
  AdminContentCard,
  AdminDataTable,
  AdminEmptyState,
  AdminErrorState,
  AdminPageHeader,
  AdminTableBottomBar,
  useAdminConfirm,
} from "@/admin"
import { useDebounce } from "@/shared/hooks/use-debounce"
import { DEFAULT_ADMIN_PAGE_SIZE } from "@/shared/lib/pagination"
import { macToast } from "@/shared/ui/animation/macos-toast"
import { Button } from "@/shared/ui/core/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

import { createPostColumns } from "./columns"
import { PostPreviewDialog } from "./components/post-preview-dialog"
import { PostsGrid } from "./components/posts-grid"
import { PostsLoadingSkeleton } from "./components/posts-loading-skeleton"
import { PostsStatsStrip } from "./components/posts-stats-strip"
import { PostsToolbar } from "./components/posts-toolbar"
import { postsTableFeatures } from "./table-config"
import type {
  AdminPost,
  PostsFilterState,
  PostsSortOption,
  PostStatus,
  PostsViewMode,
} from "./types"
import {
  useBulkSetPostsStatusMutation,
  useChangePostStatusMutation,
  useDeletePostsMutation,
  useDuplicatePostMutation,
  usePostsPageQuery,
  useTogglePostFeaturedMutation,
} from "./use-posts"

const INITIAL_FILTERS: PostsFilterState = {
  search: "",
  status: "all",
  categoryId: "all",
  groupId: "all",
  featuredOnly: false,
}

const INITIAL_SORTING: SortingState = [{ id: "publishedAt", desc: true }]

const INITIAL_COLUMN_VISIBILITY = {
  updatedAt: false,
  readTime: false,
}

function getSortingFromPreset(preset: PostsSortOption): SortingState {
  switch (preset) {
    case "updatedAt_desc":
      return [{ id: "updatedAt", desc: true }]
    case "title_asc":
      return [{ id: "title", desc: false }]
    case "readTime_desc":
      return [{ id: "readTime", desc: true }]
    case "publishedAt_desc":
    default:
      return [{ id: "publishedAt", desc: true }]
  }
}

function mapSortToServer(sorting: SortingState): {
  sortBy: "publishedAt" | "updatedAt" | "title" | "readTime"
  sortDir: "asc" | "desc"
} {
  const first = sorting[0]
  if (!first) return { sortBy: "publishedAt", sortDir: "desc" }
  const sortDir = first.desc ? "desc" : "asc"
  if (first.id === "updatedAt") return { sortBy: "updatedAt", sortDir }
  if (first.id === "title") return { sortBy: "title", sortDir }
  if (first.id === "readTime") return { sortBy: "readTime", sortDir }
  return { sortBy: "publishedAt", sortDir }
}

export function AdminPostsView() {
  const [filters, setFilters] = useState<PostsFilterState>(INITIAL_FILTERS)
  const [viewMode, setViewMode] = useState<PostsViewMode>("table")
  const [sorting, setSorting] = useState<SortingState>(INITIAL_SORTING)
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_ADMIN_PAGE_SIZE,
  })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [previewPostId, setPreviewPostId] = useState<string | null>(null)

  const debouncedSearch = useDebounce(filters.search, 300)
  const serverSort = useMemo(() => mapSortToServer(sorting), [sorting])

  const queryParams = useMemo(
    () => ({
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
      search: debouncedSearch.trim(),
      status: filters.status,
      categoryId: filters.categoryId,
      groupId: filters.groupId,
      featuredOnly: filters.featuredOnly,
      sortBy: serverSort.sortBy,
      sortDir: serverSort.sortDir,
    }),
    [
      pagination.pageIndex,
      pagination.pageSize,
      debouncedSearch,
      filters.status,
      filters.categoryId,
      filters.groupId,
      filters.featuredOnly,
      serverSort.sortBy,
      serverSort.sortDir,
    ]
  )

  const { data, isPending, isFetching, isError, error, refetch } =
    usePostsPageQuery(queryParams)
  const changeStatusMutation = useChangePostStatusMutation()
  const toggleFeaturedMutation = useTogglePostFeaturedMutation()
  const duplicateMutation = useDuplicatePostMutation()
  const bulkStatusMutation = useBulkSetPostsStatusMutation()
  const deletePostsMutation = useDeletePostsMutation()

  const posts = useMemo(() => data?.posts ?? [], [data?.posts])
  const categories = useMemo(() => data?.categories ?? [], [data?.categories])
  const groups = useMemo(() => data?.groups ?? [], [data?.groups])
  const stats = data?.stats
  const totalFiltered = data?.pagination.total ?? 0
  const totalUnfiltered = stats?.total ?? 0

  const navigate = useNavigate()
  const { confirm, ConfirmDialog } = useAdminConfirm()

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.status !== "all" ||
    filters.categoryId !== "all" ||
    filters.groupId !== "all" ||
    filters.featuredOnly

  const handleChangeStatus = useCallback(
    (postId: string, status: PostStatus) => {
      void macToast.promise(
        changeStatusMutation.mutateAsync({ id: postId, status }),
        {
          loading: {
            title: "Updating Status...",
            subtitle: "Neon DB",
            description: `Setting status to ${status}.`,
          },
          success: (updated) => ({
            title: "Status Updated",
            subtitle: updated.title,
            description: `Article is now ${updated.status}.`,
          }),
          error: (err) => ({
            title: "Update Failed",
            subtitle: "Database",
            description:
              err instanceof Error ? err.message : "Could not update status.",
          }),
        }
      )
    },
    [changeStatusMutation]
  )

  const handleToggleFeatured = useCallback(
    (postId: string) => {
      void macToast.promise(toggleFeaturedMutation.mutateAsync(postId), {
        loading: {
          title: "Updating Featured...",
          subtitle: "Neon DB",
          description: "Toggling featured flag.",
        },
        success: (updated) => ({
          title: updated.isFeatured
            ? "Marked as Featured"
            : "Removed from Featured",
          subtitle: updated.title,
          description: "Article visibility updated.",
        }),
        error: (err) => ({
          title: "Update Failed",
          subtitle: "Database",
          description:
            err instanceof Error
              ? err.message
              : "Could not update featured status.",
        }),
      })
    },
    [toggleFeaturedMutation]
  )

  const handleDuplicate = useCallback(
    (source: AdminPost) => {
      void macToast.promise(duplicateMutation.mutateAsync(source.id), {
        loading: {
          title: "Duplicating Article...",
          subtitle: source.title,
          description: "Creating a draft copy in Neon DB.",
        },
        success: (created) => ({
          title: "Article Duplicated",
          subtitle: created.title,
          description: "Draft copy created.",
        }),
        error: (err) => ({
          title: "Duplicate Failed",
          subtitle: source.title,
          description:
            err instanceof Error ? err.message : "Could not duplicate article.",
        }),
      })
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    [duplicateMutation]
  )

  const handleDeletePost = useCallback(
    async (post: AdminPost) => {
      const confirmed = await confirm({
        title: "Delete article?",
        description: `This will permanently remove "${post.title}" from Neon DB.`,
        variant: "destructive",
        confirmText: "Delete Article",
        cancelText: "Cancel",
      })

      if (!confirmed) return

      const deleted = await macToast.promise(
        deletePostsMutation.mutateAsync([post.id]),
        {
          loading: {
            title: "Deleting Article...",
            subtitle: post.title,
            description: "Removing article from Neon DB.",
          },
          success: {
            title: "Article Deleted",
            subtitle: post.title,
            description: "Article has been permanently deleted.",
          },
          error: (err) => ({
            title: "Delete Failed",
            subtitle: post.title,
            description:
              err instanceof Error ? err.message : "Could not delete article.",
          }),
        }
      )

      if (!deleted) return

      setRowSelection((prev) => {
        if (!prev[post.id]) return prev
        const next = { ...prev }
        delete next[post.id]
        return next
      })
      setPreviewPostId((prev) => (prev === post.id ? null : prev))
    },
    [confirm, deletePostsMutation]
  )

  const handleEditPost = useCallback(
    (post: AdminPost) => {
      void navigate({
        to: "/admin/posts/$postId",
        params: { postId: post.id },
      })
    },
    [navigate]
  )

  const columns = useMemo(
    () =>
      createPostColumns({
        onPreview: (post) => setPreviewPostId(post.id),
        onEdit: handleEditPost,
        onChangeStatus: handleChangeStatus,
        onToggleFeatured: handleToggleFeatured,
        onDuplicate: handleDuplicate,
        onDelete: (post) => void handleDeletePost(post),
      }),
    [
      handleChangeStatus,
      handleDeletePost,
      handleDuplicate,
      handleEditPost,
      handleToggleFeatured,
    ]
  )

  const table = useTable({
    features: postsTableFeatures,
    columns,
    data: posts,
    rowCount: totalFiltered,
    manualPagination: true,
    manualSorting: true,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    initialState: {
      columnVisibility: INITIAL_COLUMN_VISIBILITY,
    },
    state: {
      sorting,
      pagination,
      rowSelection,
    },
    onSortingChange: (updater) => {
      setSorting(updater)
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
  })

  const selectedIds = table.getSelectedRowIds()

  const previewPost = useMemo(
    () => posts.find((post) => post.id === previewPostId) ?? null,
    [posts, previewPostId]
  )

  const handleFiltersChange = (next: Partial<PostsFilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }))
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS)
    setSorting(INITIAL_SORTING)
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleBulkStatusChange = (status: PostStatus) => {
    if (selectedIds.length === 0) return
    void macToast.promise(
      bulkStatusMutation.mutateAsync({ ids: selectedIds, status }),
      {
        loading: {
          title: "Updating Articles...",
          subtitle: `${selectedIds.length} selected`,
          description: `Setting status to ${status}.`,
        },
        success: {
          title: "Articles Updated",
          subtitle: `${selectedIds.length} item(s)`,
          description: `Moved to ${status}.`,
        },
        error: (err) => ({
          title: "Bulk Update Failed",
          subtitle: "Blog Posts",
          description:
            err instanceof Error
              ? err.message
              : "Could not update selected articles.",
        }),
      }
    )
    table.resetRowSelection()
  }

  const handleBulkDelete = async () => {
    const count = selectedIds.length
    if (count === 0) return

    const confirmed = await confirm({
      title: `Delete ${count} selected ${count === 1 ? "article" : "articles"}?`,
      description:
        "Selected articles will be permanently deleted from Neon DB.",
      variant: "destructive",
      confirmText: `Delete (${count})`,
      cancelText: "Cancel",
    })

    if (!confirmed) return

    const deleted = await macToast.promise(
      deletePostsMutation.mutateAsync(selectedIds),
      {
        loading: {
          title: `Deleting ${count} article(s)...`,
          subtitle: "Neon DB",
          description: "Removing selected articles.",
        },
        success: {
          title: "Articles Deleted",
          subtitle: `${count} removed`,
          description: "Selected articles have been deleted.",
        },
        error: (err) => ({
          title: "Bulk Delete Failed",
          subtitle: "Blog Posts",
          description:
            err instanceof Error
              ? err.message
              : "Could not delete selected articles.",
        }),
      }
    )
    if (deleted) {
      table.resetRowSelection()
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Blog Posts"
          description="Manage, filter, and organize articles, series order, categories, and publication status."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Content & Blog" },
            { label: "Posts" },
          ]}
        />
        <PostsLoadingSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
        <AdminPageHeader
          title="Blog Posts"
          description="Manage, filter, and organize articles, series order, categories, and publication status."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "Content & Blog" },
            { label: "Posts" },
          ]}
        />
        <AdminErrorState
          title="Failed to load blog posts"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  const pageRows = table.getRowModel().rows

  return (
    <div className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5">
      <AdminPageHeader
        title="Blog Posts"
        description="Manage, filter, and organize articles, series order, categories, and publication status."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "Content & Blog" },
          { label: "Posts" },
        ]}
        actions={
          <Button asChild className="gap-2">
            <Link to="/admin/posts/new">
              <Plus className="size-4" />
              <span>New Article</span>
            </Link>
          </Button>
        }
      />

      <PostsStatsStrip posts={posts} stats={stats} />

      <AdminContentCard padding="none" minHeight="min-h-0" className="flex-1">
        <PostsToolbar
          posts={posts}
          statusCounts={
            stats
              ? {
                  all: stats.total,
                  published: stats.published,
                  draft: stats.draft,
                  archived: stats.archived,
                }
              : undefined
          }
          categories={categories}
          groups={groups}
          filters={filters}
          sorting={sorting}
          viewMode={viewMode}
          hasActiveFilters={hasActiveFilters}
          isAllPageSelected={table.getIsAllPageRowsSelected()}
          isSomePageSelected={table.getIsSomePageRowsSelected()}
          onToggleSelectAllPage={() => table.toggleAllPageRowsSelected()}
          onFiltersChange={handleFiltersChange}
          onSortPresetChange={(preset) => {
            setSorting(getSortingFromPreset(preset))
            setPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }}
          onViewModeChange={setViewMode}
          onResetFilters={handleResetFilters}
        />

        <div className="flex flex-1 flex-col px-5 py-4">
          {totalUnfiltered === 0 ? (
            <AdminEmptyState
              icon={<FileText className="size-6" />}
              title="No articles in this workspace"
              description="Create your first article to publish on your blog."
              actions={
                <Button asChild className="gap-2">
                  <Link to="/admin/posts/new">
                    <Plus className="size-4" />
                    <span>Create first article</span>
                  </Link>
                </Button>
              }
            />
          ) : totalFiltered === 0 ? (
            <AdminEmptyState
              icon={<SearchX className="size-6" />}
              title="No matching articles"
              description="Try adjusting your search query, status tab, category, or series filter."
              actions={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                  className="gap-1.5"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reset all filters</span>
                </Button>
              }
            />
          ) : viewMode === "table" ? (
            <AdminDataTable table={table} />
          ) : (
            <PostsGrid
              rows={pageRows}
              onPreview={(post) => setPreviewPostId(post.id)}
              onEdit={handleEditPost}
              onChangeStatus={handleChangeStatus}
              onToggleFeatured={handleToggleFeatured}
              onDuplicate={handleDuplicate}
              onDelete={(post) => void handleDeletePost(post)}
            />
          )}
        </div>

        {totalFiltered > 0 && (
          <AdminTableBottomBar
            table={table}
            selectedCount={selectedIds.length}
            totalRows={totalFiltered}
            singularLabel="post"
            pluralLabel="posts"
            bulkActions={
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => handleBulkStatusChange("published")}
                      aria-label="Publish selected posts"
                      className="size-7 rounded-lg"
                    >
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Publish selected</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => handleBulkStatusChange("draft")}
                      aria-label="Move selected posts to draft"
                      className="size-7 rounded-lg"
                    >
                      <FileEdit className="size-3.5 text-amber-500" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Move to draft</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => handleBulkStatusChange("archived")}
                      aria-label="Archive selected posts"
                      className="size-7 rounded-lg"
                    >
                      <Archive className="size-3.5 text-muted-foreground" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Archive selected</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => void handleBulkDelete()}
                      aria-label="Delete selected posts"
                      className="size-7 rounded-lg"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Delete selected</TooltipContent>
                </Tooltip>
              </>
            }
          />
        )}
      </AdminContentCard>

      <PostPreviewDialog
        post={previewPost}
        open={Boolean(previewPost)}
        onOpenChange={(open) => {
          if (!open) setPreviewPostId(null)
        }}
        onEdit={handleEditPost}
        onChangeStatus={handleChangeStatus}
        onToggleFeatured={handleToggleFeatured}
      />

      <ConfirmDialog />
    </div>
  )
}
