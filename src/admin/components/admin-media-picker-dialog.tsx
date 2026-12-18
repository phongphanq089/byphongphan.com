import {
  Check,
  Folder,
  FolderOpen,
  FolderPlus,
  Images,
  Loader2,
  Search,
  Upload,
  X,
} from "lucide-react"
import { type ChangeEvent, useMemo, useRef, useState } from "react"

import { cn } from "@/shared/lib/utils"
import { macToast } from "@/shared/ui/animation/macos-toast"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/core/dialog"
import { Input } from "@/shared/ui/core/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/ui/core/input-group"

import type {
  AdminMediaAsset,
  MediaFolder,
  MediaKind,
} from "../features/media/types"
import {
  uploadedResultToMediaAsset,
  uploadToImageKit,
} from "../features/media/upload-imagekit"
import {
  useCreateMediaAssetsMutation,
  useCreateMediaFolderMutation,
  useMediaLibraryQuery,
} from "../features/media/use-media-library"
import { formatFileSize, getMediaFolderLabel } from "../features/media/utils"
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
  title = "Choose from Media Library",
  description = "Select an existing asset to reuse or upload a new file to the library.",
}: AdminMediaPickerDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { data } = useMediaLibraryQuery()
  const createAssetsMutation = useCreateMediaAssetsMutation()
  const createFolderMutation = useCreateMediaFolderMutation()
  const assets = useMemo(() => data?.assets ?? [], [data?.assets])
  const folders = useMemo(() => data?.folders ?? [], [data?.folders])

  const [search, setSearch] = useState("")
  const [folderFilter, setFolderFilter] = useState<"all" | MediaFolder>("all")
  const [isAddingFolder, setIsAddingFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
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

  const canUploadToFolder =
    folderFilter !== "all" && folders.some((item) => item.id === folderFilter)

  const handleQuickCreateFolder = async () => {
    const trimmed = newFolderName.trim()
    if (!trimmed) return
    const created = await macToast.promise(
      createFolderMutation.mutateAsync({ name: trimmed }),
      {
        loading: {
          title: "Creating Folder...",
          subtitle: trimmed,
          description: "Adding folder to Media Library.",
        },
        success: (res) => ({
          title: "Folder Created",
          subtitle: res.name,
          description: "Folder selected for upload.",
        }),
        error: (err) => ({
          title: "Create Failed",
          subtitle: trimmed,
          description:
            err instanceof Error ? err.message : "Could not create folder.",
        }),
      }
    )
    setNewFolderName("")
    setIsAddingFolder(false)
    if (created?.id) {
      setFolderFilter(created.id)
    }
  }

  const handleUploadNew = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || isUploading || !canUploadToFolder) return

    const targetFolder = folderFilter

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
    const saved = await createAssetsMutation
      .mutateAsync([created])
      .catch(() => null)
    const finalAsset = saved?.[0] ?? created
    setSelectedAssetId(finalAsset.id)
    onSelect(finalAsset)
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
          setFolderFilter("all")
          setSearch("")
          setSelectedAssetId(null)
          setIsAddingFolder(false)
          setNewFolderName("")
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
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Search className="size-3.5 text-muted-foreground" />
            </InputGroupAddon>

            <InputGroupInput
              nativeInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search existing media by name, filename, or alt text..."
              className="text-xs"
            />

            <InputGroupAddon align="inline-end" className="gap-1.5">
              {search && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="size-6 rounded-md text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </Button>
              )}

              <div className="h-4 w-px bg-border" />

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isUploading || !canUploadToFolder}
                title={
                  canUploadToFolder
                    ? `Upload to ${getMediaFolderLabel(folders, folderFilter)}`
                    : "Select or create a folder first before uploading"
                }
                onClick={() => fileInputRef.current?.click()}
                className="h-7 shrink-0 gap-1.5 rounded-md px-2.5 text-xs font-medium text-foreground"
              >
                {isUploading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Upload className="size-3.5" />
                )}
                <span>{isUploading ? "Uploading..." : "Upload New File"}</span>
              </Button>
            </InputGroupAddon>
          </InputGroup>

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

            {isAddingFolder ? (
              <div className="inline-flex items-center gap-1 rounded-full border border-border bg-background py-0.5 pr-1 pl-2.5">
                <Input
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      void handleQuickCreateFolder()
                    } else if (e.key === "Escape") {
                      setIsAddingFolder(false)
                      setNewFolderName("")
                    }
                  }}
                  placeholder="Folder name..."
                  autoFocus
                  className="h-6 w-28 border-0 bg-transparent px-0 text-[11px] shadow-none focus-visible:ring-0"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => void handleQuickCreateFolder()}
                  aria-label="Create folder"
                  className="size-5 rounded-full"
                >
                  <Check className="size-3" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => {
                    setIsAddingFolder(false)
                    setNewFolderName("")
                  }}
                  aria-label="Cancel new folder"
                  className="size-5 rounded-full"
                >
                  <X className="size-3" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsAddingFolder(true)}
                className="h-7 gap-1 rounded-full border border-dashed border-border/80 px-2.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <FolderPlus className="size-3" />
                <span>New Folder</span>
              </Button>
            )}
          </div>

          {!canUploadToFolder && (
            <p className="text-[11px] text-muted-foreground">
              Select or create a folder above to enable uploading a new file.
            </p>
          )}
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
