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
  Trash2,
  Upload,
} from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import {
  AdminContentCard,
  AdminDataTable,
  AdminEmptyState,
  AdminPageHeader,
  AdminTableBottomBar,
  useAdminConfirm,
} from "@/admin"
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui"

import { useMediaLibraryStore } from "../../store/media-library-store"
import { createMediaColumns } from "./columns"
import { MediaFoldersDialog } from "./components/media-folders-dialog"
import { MediaGrid } from "./components/media-grid"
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

const INITIAL_FILTERS: MediaFilterState = {
  search: "",
  tab: "all",
  folder: "all",
}

export function AdminMediaView() {
  const assets = useMediaLibraryStore((state) => state.assets)
  const folders = useMediaLibraryStore((state) => state.folders)
  const addAssets = useMediaLibraryStore((state) => state.addAssets)
  const updateAssetMetadata = useMediaLibraryStore(
    (state) => state.updateAssetMetadata
  )
  const removeAsset = useMediaLibraryStore((state) => state.removeAsset)
  const removeAssets = useMediaLibraryStore((state) => state.removeAssets)
  const moveAssetsToFolder = useMediaLibraryStore(
    (state) => state.moveAssetsToFolder
  )
  const createFolder = useMediaLibraryStore((state) => state.createFolder)
  const renameFolder = useMediaLibraryStore((state) => state.renameFolder)
  const deleteFolder = useMediaLibraryStore((state) => state.deleteFolder)
  const [filters, setFilters] = useState<MediaFilterState>(INITIAL_FILTERS)
  const [viewMode, setViewMode] = useState<MediaViewMode>("grid")
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 8,
  })

  const [uploadOpen, setUploadOpen] = useState(false)
  const [manageFoldersOpen, setManageFoldersOpen] = useState(false)
  const [inspectingAsset, setInspectingAsset] =
    useState<AdminMediaAsset | null>(null)

  const { confirm, ConfirmDialog } = useAdminConfirm()

  const tabCounts = useMemo<Record<MediaTab, number>>(
    () => ({
      all: assets.length,
      image: assets.filter((item) => item.kind === "image").length,
      video: assets.filter((item) => item.kind === "video").length,
      audio: assets.filter((item) => item.kind === "audio").length,
    }),
    [assets]
  )

  const folderCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {}
    for (const item of assets) {
      counts[item.folder] = (counts[item.folder] ?? 0) + 1
    }
    return counts
  }, [assets])

  const filteredAssets = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    return assets.filter((item) => {
      if (filters.tab !== "all" && item.kind !== filters.tab) return false
      if (filters.folder !== "all" && item.folder !== filters.folder) {
        return false
      }
      if (!q) return true

      return (
        item.name.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.mimeType.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q)
      )
    })
  }, [assets, filters])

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

      removeAsset(asset.id)
      setRowSelection((prev) => {
        const next = { ...prev }
        delete next[asset.id]
        return next
      })
    },
    [confirm, removeAsset]
  )

  const handleSaveMetadata = useCallback(
    (
      id: string,
      updates: Pick<AdminMediaAsset, "name" | "altText" | "folder">
    ) => {
      updateAssetMetadata(id, updates)
    },
    [updateAssetMetadata]
  )

  const handleUploadAssets = useCallback(
    (uploaded: AdminMediaAsset[]) => {
      addAssets(uploaded)
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    },
    [addAssets]
  )

  const handleCreateFolder = useCallback(
    (name: string): MediaFolder | null => {
      return createFolder(name)
    },
    [createFolder]
  )

  const handleRenameFolder = useCallback(
    (id: MediaFolder, name: string) => {
      renameFolder(id, name)
    },
    [renameFolder]
  )

  const handleDeleteFolder = useCallback(
    (id: MediaFolder, reassignToId?: MediaFolder) => {
      deleteFolder(id, reassignToId)
      setFilters((prev) =>
        prev.folder === id ? { ...prev, folder: "all" } : prev
      )
    },
    [deleteFolder]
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
    data: filteredAssets,
    columns,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    state: {
      sorting,
      rowSelection,
      pagination,
    },
    onSortingChange: setSorting,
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

    removeAssets(selectedIds)
    setRowSelection({})
  }

  const handleBulkMoveToFolder = (targetFolderId: MediaFolder) => {
    if (selectedIds.length === 0) return
    moveAssetsToFolder(selectedIds, targetFolderId)
    setRowSelection({})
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

      <MediaStatsStrip assets={assets} />

      <AdminContentCard padding="none">
        <MediaToolbar
          filters={filters}
          viewMode={viewMode}
          counts={tabCounts}
          folders={folders}
          folderCounts={folderCounts}
          totalAssetsCount={assets.length}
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
          {filteredAssets.length === 0 ? (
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

        {filteredAssets.length > 0 && (
          <AdminTableBottomBar
            table={table}
            selectedCount={selectedIds.length}
            totalRows={filteredAssets.length}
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
          handleCreateFolder(name)
        }}
        onRenameFolder={handleRenameFolder}
        onDeleteFolder={handleDeleteFolder}
      />

      <ConfirmDialog />
    </div>
  )
}
