import {
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table"
import {
  ExternalLink,
  Folder,
  FolderInput,
  Images,
  RefreshCw,
  Trash2,
  Upload,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/core/dropdown-menu"

import { createMediaColumns } from "./columns"
import { MediaFoldersDialog } from "./components/media-folders-dialog"
import { MediaGrid } from "./components/media-grid"
import { MediaLoadingSkeleton } from "./components/media-loading-skeleton"
import { MediaPreviewDialog } from "./components/media-preview-dialog"
import { MediaStatsStrip } from "./components/media-stats-strip"
import { MediaToolbar } from "./components/media-toolbar"
import { MediaUploadDialog } from "./components/media-upload-dialog"
import { mediaTableFeatures } from "./table-config"
import type {
  AdminMediaAsset,
  MediaFilterState,
  MediaFolder,
  MediaTab,
  MediaViewMode,
} from "./types"
import {
  useCreateMediaAssetsMutation,
  useCreateMediaFolderMutation,
  useDeleteMediaAssetsMutation,
  useDeleteMediaFolderMutation,
  useMediaPageQuery,
  useMoveMediaAssetsMutation,
  useRenameMediaFolderMutation,
  useSyncMediaFromImageKitMutation,
  useUpdateMediaAssetMutation,
} from "./use-media-library"

const INITIAL_FILTERS: MediaFilterState = {
  search: "",
  tab: "all",
  folder: "all",
}

function mapMediaSort(sorting: SortingState): {
  sortBy: "createdAt" | "name" | "sizeBytes" | "kind"
  sortDir: "asc" | "desc"
} {
  const first = sorting[0]
  if (!first) return { sortBy: "createdAt", sortDir: "desc" }
  const sortDir = first.desc ? "desc" : "asc"
  if (first.id === "name") return { sortBy: "name", sortDir }
  if (first.id === "sizeBytes") return { sortBy: "sizeBytes", sortDir }
  if (first.id === "kind") return { sortBy: "kind", sortDir }
  return { sortBy: "createdAt", sortDir }
}

export function AdminMediaView() {
  const [filters, setFilters] = useState<MediaFilterState>(INITIAL_FILTERS)
  const [viewMode, setViewMode] = useState<MediaViewMode>("grid")
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_ADMIN_PAGE_SIZE,
  })

  const debouncedSearch = useDebounce(filters.search, 300)
  const serverSort = useMemo(() => mapMediaSort(sorting), [sorting])

  const { data, isPending, isFetching, isError, error, refetch } =
    useMediaPageQuery({
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
      search: debouncedSearch.trim(),
      kind: filters.tab,
      folder: filters.folder,
      sortBy: serverSort.sortBy,
      sortDir: serverSort.sortDir,
    })
  const createAssetsMutation = useCreateMediaAssetsMutation()
  const updateAssetMutation = useUpdateMediaAssetMutation()
  const moveAssetsMutation = useMoveMediaAssetsMutation()
  const deleteAssetsMutation = useDeleteMediaAssetsMutation()
  const createFolderMutation = useCreateMediaFolderMutation()
  const renameFolderMutation = useRenameMediaFolderMutation()
  const deleteFolderMutation = useDeleteMediaFolderMutation()
  const syncImageKitMutation = useSyncMediaFromImageKitMutation()

  const handleSyncImageKit = async () => {
    await macToast.promise(syncImageKitMutation.mutateAsync(), {
      loading: {
        title: "Syncing ImageKit...",
        subtitle: "/byphongphan",
        description: "Fetching folders and files from ImageKit.",
      },
      success: (res) => ({
        title: "ImageKit Synced",
        subtitle: `${res.syncedFolders} folders · ${res.syncedAssets} files`,
        description: "Media library updated from ImageKit.",
      }),
      error: (err) => ({
        title: "Sync Failed",
        subtitle: "ImageKit API",
        description:
          err instanceof Error ? err.message : "Could not sync from ImageKit.",
      }),
    })
  }

  const assets = useMemo(() => data?.items ?? [], [data?.items])
  const folders = useMemo(() => data?.folders ?? [], [data?.folders])
  const stats = data?.stats
  const folderCounts = useMemo<Record<string, number>>(
    () => data?.folderCounts ?? {},
    [data?.folderCounts]
  )
  const totalFiltered = data?.pagination.total ?? 0
  const totalUnfiltered = stats?.total ?? 0

  const [uploadOpen, setUploadOpen] = useState(false)
  const [manageFoldersOpen, setManageFoldersOpen] = useState(false)
  const [inspectingAsset, setInspectingAsset] =
    useState<AdminMediaAsset | null>(null)

  const { confirm, ConfirmDialog } = useAdminConfirm()

  const tabCounts = useMemo<Record<MediaTab, number>>(
    () => ({
      all: stats?.total ?? assets.length,
      image: stats?.image ?? 0,
      video: stats?.video ?? 0,
      audio: stats?.audio ?? 0,
    }),
    [stats, assets.length]
  )

  const handleFiltersChange = useCallback((next: MediaFilterState) => {
    setFilters(next)
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    setRowSelection({})
  }, [])

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS)
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    setRowSelection({})
  }, [])

  const handleDeleteAsset = useCallback(
    async (asset: AdminMediaAsset) => {
      const ok = await confirm({
        title: `Delete "${asset.name}"?`,
        description:
          asset.usedInCount > 0
            ? `This asset is currently referenced in ${asset.usedInCount} item(s). Deleting it may leave broken media links.`
            : "This action will remove the file from the media library.",
        variant: "destructive",
        confirmText: "Delete Asset",
        cancelText: "Cancel",
      })
      if (!ok) return

      const deleted = await macToast.promise(
        deleteAssetsMutation.mutateAsync({ ids: [asset.id] }),
        {
          loading: {
            title: "Deleting Asset...",
            subtitle: asset.name,
            description: "Removing file from ImageKit and database.",
          },
          success: {
            title: "Asset Deleted",
            subtitle: asset.name,
            description: "Media asset has been removed.",
          },
          error: (err) => ({
            title: "Delete Failed",
            subtitle: asset.name,
            description:
              err instanceof Error ? err.message : "Could not delete asset.",
          }),
        }
      )

      if (!deleted) return

      setRowSelection((prev) => {
        const next = { ...prev }
        delete next[asset.id]
        return next
      })
    },
    [confirm, deleteAssetsMutation]
  )

  const handleSaveMetadata = useCallback(
    (
      id: string,
      updates: Pick<AdminMediaAsset, "name" | "altText" | "folder">
    ) => {
      void macToast.promise(
        updateAssetMutation.mutateAsync({
          id,
          name: updates.name,
          altText: updates.altText,
          folder: updates.folder,
        }),
        {
          loading: {
            title: "Saving Metadata...",
            subtitle: updates.name,
            description: "Updating asset details in Neon DB.",
          },
          success: {
            title: "Metadata Saved",
            subtitle: updates.name,
            description: "Asset details have been updated.",
          },
          error: (err) => ({
            title: "Update Failed",
            subtitle: updates.name,
            description:
              err instanceof Error
                ? err.message
                : "Could not update asset metadata.",
          }),
        }
      )
    },
    [updateAssetMutation]
  )

  const handleUploadAssets = useCallback(
    (uploaded: AdminMediaAsset[]) => {
      if (uploaded.length === 0) return
      void macToast.promise(createAssetsMutation.mutateAsync(uploaded), {
        loading: {
          title: "Saving Media...",
          subtitle: `${uploaded.length} asset(s)`,
          description: "Registering uploaded files in Media Library.",
        },
        success: {
          title: "Media Saved",
          subtitle: `${uploaded.length} asset(s)`,
          description: "Assets are ready in your Media Library.",
        },
        error: (err) => ({
          title: "Save Failed",
          subtitle: "Database",
          description:
            err instanceof Error
              ? err.message
              : "Could not save uploaded assets.",
        }),
      })
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    [createAssetsMutation]
  )

  const handleCreateFolder = useCallback(
    async (name: string): Promise<MediaFolder | null> => {
      const created = await macToast.promise(
        createFolderMutation.mutateAsync({ name }),
        {
          loading: {
            title: "Creating Folder...",
            subtitle: name,
            description: "Adding folder to Media Library.",
          },
          success: (res) => ({
            title: "Folder Created",
            subtitle: res.name,
            description: "Folder is ready to use.",
          }),
          error: (err) => ({
            title: "Create Failed",
            subtitle: name,
            description:
              err instanceof Error ? err.message : "Could not create folder.",
          }),
        }
      )
      return created?.id ?? null
    },
    [createFolderMutation]
  )

  const handleRenameFolder = useCallback(
    (id: MediaFolder, name: string) => {
      void macToast.promise(renameFolderMutation.mutateAsync({ id, name }), {
        loading: {
          title: "Renaming Folder...",
          subtitle: name,
          description: "Updating folder name.",
        },
        success: {
          title: "Folder Renamed",
          subtitle: name,
          description: "Folder name updated.",
        },
        error: (err) => ({
          title: "Rename Failed",
          subtitle: name,
          description:
            err instanceof Error ? err.message : "Could not rename folder.",
        }),
      })
    },
    [renameFolderMutation]
  )

  const handleDeleteFolder = useCallback(
    (id: MediaFolder, reassignToId?: MediaFolder) => {
      void macToast.promise(
        deleteFolderMutation.mutateAsync({ id, reassignToId }),
        {
          loading: {
            title: "Deleting Folder...",
            subtitle: id,
            description: "Updating folder assignments.",
          },
          success: {
            title: "Folder Deleted",
            subtitle: id,
            description: "Folder has been removed.",
          },
          error: (err) => ({
            title: "Delete Failed",
            subtitle: id,
            description:
              err instanceof Error ? err.message : "Could not delete folder.",
          }),
        }
      )
      setFilters((prev) =>
        prev.folder === id ? { ...prev, folder: "all" } : prev
      )
    },
    [deleteFolderMutation]
  )

  const columns = useMemo(
    () =>
      createMediaColumns({
        folders,
        onInspect: setInspectingAsset,
        onDelete: (asset) => void handleDeleteAsset(asset),
      }),
    [folders, handleDeleteAsset]
  )

  const table = useTable({
    features: mediaTableFeatures,
    data: assets,
    columns,
    rowCount: totalFiltered,
    manualPagination: true,
    manualSorting: true,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    state: {
      sorting,
      rowSelection,
      pagination,
    },
    onSortingChange: (updater) => {
      setSorting(updater)
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  })

  const pageRows = table.getRowModel().rows
  const paginatedAssets = pageRows.map((row) => row.original)
  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id])

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return

    const ok = await confirm({
      title: `Delete ${selectedIds.length} selected asset(s)?`,
      description:
        "Selected images, videos, or audio files will be permanently removed from the media library.",
      variant: "destructive",
      confirmText: `Delete (${selectedIds.length})`,
      cancelText: "Cancel",
    })
    if (!ok) return

    const deleted = await macToast.promise(
      deleteAssetsMutation.mutateAsync({ ids: selectedIds }),
      {
        loading: {
          title: `Deleting ${selectedIds.length} asset(s)...`,
          subtitle: "ImageKit & Neon DB",
          description: "Removing selected files from CDN and database.",
        },
        success: {
          title: "Assets Deleted",
          subtitle: `${selectedIds.length} removed`,
          description: "Selected media assets have been deleted.",
        },
        error: (err) => ({
          title: "Bulk Delete Failed",
          subtitle: "Media Library",
          description:
            err instanceof Error ? err.message : "Could not delete assets.",
        }),
      }
    )
    if (deleted) {
      setRowSelection({})
    }
  }

  const handleBulkMoveToFolder = (targetFolderId: MediaFolder) => {
    if (selectedIds.length === 0) return
    void macToast.promise(
      moveAssetsMutation.mutateAsync({ ids: selectedIds, targetFolderId }),
      {
        loading: {
          title: "Moving Assets...",
          subtitle: `${selectedIds.length} item(s)`,
          description: "Updating folder assignment.",
        },
        success: {
          title: "Assets Moved",
          subtitle: `${selectedIds.length} item(s)`,
          description: "Folder updated successfully.",
        },
        error: (err) => ({
          title: "Move Failed",
          subtitle: "Media Library",
          description:
            err instanceof Error ? err.message : "Could not move assets.",
        }),
      }
    )
    setRowSelection({})
  }

  if (isPending) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <AdminPageHeader
          title="Media Library"
          description="Manage images, demo videos, and audio tracks used across your portfolio and blog."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Media Library" },
          ]}
        />
        <MediaLoadingSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <AdminPageHeader
          title="Media Library"
          description="Manage images, demo videos, and audio tracks used across your portfolio and blog."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Media Library" },
          ]}
        />
        <AdminErrorState
          title="Failed to load media library"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <AdminPageHeader
        title="Media Library"
        description="Manage images, demo videos, and audio tracks used across your portfolio and blog."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "System & Media" },
          { label: "Media Library" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <a
                href="https://imagekit.io/dashboard"
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="size-3.5" />
                <span>ImageKit</span>
              </a>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={syncImageKitMutation.isPending}
              onClick={() => void handleSyncImageKit()}
            >
              <RefreshCw
                className={
                  syncImageKitMutation.isPending
                    ? "size-3.5 animate-spin"
                    : "size-3.5"
                }
              />
              <span>
                {syncImageKitMutation.isPending
                  ? "Syncing..."
                  : "Sync ImageKit"}
              </span>
            </Button>

            <Button
              type="button"
              size="sm"
              className="gap-1.5"
              onClick={() => setUploadOpen(true)}
            >
              <Upload className="size-3.5" />
              <span>Upload Media</span>
            </Button>
          </div>
        }
      />

      <MediaStatsStrip assets={assets} stats={stats} />

      <AdminContentCard padding="none">
        <MediaToolbar
          filters={filters}
          viewMode={viewMode}
          counts={tabCounts}
          folders={folders}
          folderCounts={folderCounts}
          totalAssetsCount={totalUnfiltered}
          isAllPageSelected={table.getIsAllPageRowsSelected()}
          isSomePageSelected={table.getIsSomePageRowsSelected()}
          onToggleSelectAllPage={() =>
            table.toggleAllPageRowsSelected(!table.getIsAllPageRowsSelected())
          }
          onFiltersChange={handleFiltersChange}
          onViewModeChange={setViewMode}
          onCreateFolder={handleCreateFolder}
          onOpenManageFolders={() => setManageFoldersOpen(true)}
          onReset={handleResetFilters}
        />

        <div className="flex flex-1 flex-col">
          {totalFiltered === 0 ? (
            <AdminEmptyState
              icon={<Images className="size-6" />}
              title="No media assets found"
              description="No images, videos, or audio files match your current filters."
              actions={
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                  >
                    Reset Filters
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setUploadOpen(true)}
                  >
                    Upload Media
                  </Button>
                </div>
              }
            />
          ) : viewMode === "grid" ? (
            <MediaGrid
              assets={paginatedAssets}
              folders={folders}
              isRowSelected={(id) => Boolean(rowSelection[id])}
              onToggleSelect={(id) =>
                setRowSelection((prev) => {
                  const next = { ...prev }
                  if (next[id]) {
                    delete next[id]
                  } else {
                    next[id] = true
                  }
                  return next
                })
              }
              onInspect={setInspectingAsset}
              onDelete={(asset) => void handleDeleteAsset(asset)}
            />
          ) : (
            <AdminDataTable table={table} />
          )}
        </div>

        {totalFiltered > 0 && (
          <AdminTableBottomBar
            table={table}
            selectedCount={selectedIds.length}
            totalRows={totalFiltered}
            singularLabel="asset"
            pluralLabel="assets"
            bulkActions={
              <div className="flex flex-wrap items-center gap-1.5">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 gap-1.5 px-2.5 text-xs"
                      />
                    }
                  >
                    <FolderInput className="size-3.5" />
                    <span>Move to folder</span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-44 text-xs">
                    {folders.map((folder) => (
                      <DropdownMenuItem
                        key={folder.id}
                        className="cursor-pointer"
                        onClick={() => handleBulkMoveToFolder(folder.id)}
                      >
                        <Folder className="size-3.5 text-muted-foreground" />
                        <span>{folder.name}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="h-7 gap-1.5 px-2.5 text-xs"
                  onClick={() => void handleBulkDelete()}
                >
                  <Trash2 className="size-3.5" />
                  <span>Delete Selected</span>
                </Button>
              </div>
            }
          />
        )}
      </AdminContentCard>

      <MediaUploadDialog
        open={uploadOpen}
        folders={folders}
        defaultFolder={filters.folder !== "all" ? filters.folder : undefined}
        onOpenChange={setUploadOpen}
        onUpload={handleUploadAssets}
        onCreateFolder={handleCreateFolder}
      />

      <MediaPreviewDialog
        asset={inspectingAsset}
        folders={folders}
        onOpenChange={(open) => {
          if (!open) setInspectingAsset(null)
        }}
        onSaveMetadata={handleSaveMetadata}
        onDelete={(asset) => void handleDeleteAsset(asset)}
      />

      <MediaFoldersDialog
        open={manageFoldersOpen}
        onOpenChange={setManageFoldersOpen}
        folders={folders}
        folderCounts={folderCounts}
        onCreateFolder={(name) => {
          void handleCreateFolder(name)
        }}
        onRenameFolder={handleRenameFolder}
        onDeleteFolder={handleDeleteFolder}
      />

      <ConfirmDialog />
    </div>
  )
}
