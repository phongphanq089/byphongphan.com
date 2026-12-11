import {
  Check,
  Folder,
  FolderOpen,
  Images,
  Loader2,
  Search,
  Upload,
  X,
} from "lucide-react"
import { type ChangeEvent, useMemo, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  macToast,
} from "@/shared/ui"

import type {
  AdminMediaAsset,
  MediaFolder,
  MediaKind,
} from "../features/media/types"
import {
  uploadedResultToMediaAsset,
  uploadToImageKit,
} from "../features/media/upload-imagekit"
import { formatFileSize, getMediaFolderLabel } from "../features/media/utils"
import { useMediaLibraryStore } from "../store/media-library-store"
import { AdminMediaThumbnail } from "./admin-media-thumbnail"

export interface AdminMediaPickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (asset: AdminMediaAsset) => void
  value?: string
  allowedKinds?: MediaKind[]
  defaultFolder?: MediaFolder
  title?: string
  description?: string
}

export function AdminMediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
  value,
  allowedKinds = ["image"],
  defaultFolder,
  title = "Choose from Media Library",
  description = "Select an existing asset to reuse or upload a new file to the library.",
}: AdminMediaPickerDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const assets = useMediaLibraryStore((state) => state.assets)
  const folders = useMediaLibraryStore((state) => state.folders)
  const addAssets = useMediaLibraryStore((state) => state.addAssets)

  const [search, setSearch] = useState("")
  const [folderFilter, setFolderFilter] = useState<"all" | MediaFolder>(
    defaultFolder ?? "all"
  )
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const kindFilteredAssets = useMemo(
    () =>
      assets.filter((item) =>
        allowedKinds.length > 0 ? allowedKinds.includes(item.kind) : true
      ),
    [assets, allowedKinds]
  )

  const folderCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {}
    for (const item of kindFilteredAssets) {
      counts[item.folder] = (counts[item.folder] ?? 0) + 1
    }
    return counts
  }, [kindFilteredAssets])

  const visibleAssets = useMemo(() => {
    const q = search.trim().toLowerCase()
    return kindFilteredAssets.filter((item) => {
      if (folderFilter !== "all" && item.folder !== folderFilter) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q)
      )
    })
  }, [kindFilteredAssets, folderFilter, search])

  const selectedAsset = useMemo(() => {
    if (selectedAssetId) {
      return visibleAssets.find((item) => item.id === selectedAssetId) ?? null
    }
    if (value) {
      return visibleAssets.find((item) => item.url === value) ?? null
    }
    return null
  }, [selectedAssetId, value, visibleAssets])

  const handleUploadNew = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || isUploading) return

    const targetFolder =
      folderFilter !== "all"
        ? folderFilter
        : (defaultFolder ?? folders[0]?.id ?? "blog")

    setIsUploading(true)
    const uploaded = await macToast.promise(
      uploadToImageKit(file, targetFolder),
      {
        loading: {
          title: "Uploading to ImageKit...",
          subtitle: file.name,
          description: "Transferring file to ImageKit CDN.",
        },
        success: (res) => ({
          title: "Upload Completed",
          subtitle: res.name,
          description: "Asset added to Media Library.",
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

    const created = uploadedResultToMediaAsset(uploaded, file, targetFolder)
    addAssets([created])
    setSelectedAssetId(created.id)
    onSelect(created)
    onOpenChange(false)
  }

  const handleConfirm = () => {
    if (!selectedAsset) return
    onSelect(selectedAsset)
    onOpenChange(false)
  }

  const acceptAttr = useMemo(() => {
    if (allowedKinds.length === 0) return "image/*,video/*,audio/*"
    return allowedKinds.map((kind) => `${kind}/*`).join(",")
  }, [allowedKinds])

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setFolderFilter(defaultFolder ?? "all")
          setSearch("")
          setSelectedAssetId(null)
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <input
          ref={fileInputRef}
          type="file"
          accept={acceptAttr}
          onChange={handleUploadNew}
          className="sr-only"
        />

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search existing media by name, filename, or alt text..."
                className="h-9 pr-8 pl-8 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-9 shrink-0 gap-1.5 px-3 text-xs"
            >
              {isUploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Upload className="size-3.5" />
              )}
              <span>{isUploading ? "Uploading..." : "Upload New File"}</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant={folderFilter === "all" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setFolderFilter("all")}
              className="h-7 gap-1.5 rounded-full px-2.5 text-[11px]"
            >
              <FolderOpen className="size-3 text-muted-foreground" />
              <span>All Folders</span>
              <Badge
                variant={folderFilter === "all" ? "outline" : "secondary"}
                className="h-4 min-w-4 px-1 text-[10px] tabular-nums"
              >
                {kindFilteredAssets.length}
              </Badge>
            </Button>

            {folders.map((folder) => {
              const isActive = folderFilter === folder.id
              return (
                <Button
                  key={folder.id}
                  type="button"
                  variant={isActive ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setFolderFilter(folder.id)}
                  className="h-7 gap-1.5 rounded-full px-2.5 text-[11px]"
                >
                  <Folder className="size-3 text-muted-foreground" />
                  <span>{folder.name}</span>
                  <Badge
                    variant={isActive ? "outline" : "secondary"}
                    className="h-4 min-w-4 px-1 text-[10px] tabular-nums"
                  >
                    {folderCounts[folder.id] ?? 0}
                  </Badge>
                </Button>
              )
            })}
          </div>
        </div>

        <div className="min-h-60 flex-1 overflow-y-auto rounded-xl border border-border/70 bg-muted/15 p-3">
          {visibleAssets.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center gap-2 text-center">
              <div className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
                <Images className="size-4" />
              </div>
              <p className="text-xs font-medium text-foreground">
                No matching media found
              </p>
              <p className="text-[11px] text-muted-foreground">
                Try another folder or upload a new file directly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {visibleAssets.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelectedAssetId(asset.id)}
                    onDoubleClick={() => {
                      onSelect(asset)
                      onOpenChange(false)
                    }}
                    className={cn(
                      "group relative flex flex-col overflow-hidden rounded-lg border bg-background text-left transition-all",
                      isSelected
                        ? "border-primary ring-2 ring-primary/25"
                        : "border-border/70 hover:border-border"
                    )}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/40">
                      <AdminMediaThumbnail
                        src={asset.thumbnailUrl ?? asset.url}
                        alt={asset.altText || asset.name}
                        title={asset.name}
                        className="h-full w-full rounded-none border-0"
                        iconClassName="size-6"
                      />
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
                          <Check className="size-3" />
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-1.5 p-2">
                      <div>
                        <p className="truncate text-[11px] font-semibold text-foreground">
                          {asset.name}
                        </p>
                        <p className="truncate font-mono text-[10px] text-muted-foreground">
                          {asset.fileName}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[10px] text-muted-foreground">
                        <Badge
                          variant="outline"
                          className="h-4 px-1 text-[9px] font-normal"
                        >
                          {getMediaFolderLabel(folders, asset.folder)}
                        </Badge>
                        <span className="font-mono tabular-nums">
                          {formatFileSize(asset.sizeBytes)}
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <DialogFooter className="items-center justify-between gap-2 sm:justify-between">
          <p className="truncate text-[11px] text-muted-foreground">
            {selectedAsset ? (
              <>
                Selected:{" "}
                <span className="font-medium text-foreground">
                  {selectedAsset.name}
                </span>{" "}
                ({selectedAsset.fileName})
              </>
            ) : (
              "Click an item to select, or double-click to apply immediately."
            )}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!selectedAsset}
              onClick={handleConfirm}
            >
              Use Selected
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
