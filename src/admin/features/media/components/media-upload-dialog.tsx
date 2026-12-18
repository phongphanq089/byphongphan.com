import { FolderPlus } from "lucide-react"
import { useState } from "react"

import { FileUpload } from "@/shared/ui/animation/file-upload"
import { Button } from "@/shared/ui/core/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/core/dialog"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/ui/core/input-group"
import { Label } from "@/shared/ui/core/label"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/core/select"

import type { AdminMediaAsset, AdminMediaFolder, MediaFolder } from "../types"
import {
  uploadedResultToMediaAsset,
  uploadToImageKit,
} from "../upload-imagekit"
import { getMediaFolderLabel } from "../utils"

interface MediaUploadDialogProps {
  open: boolean
  folders: AdminMediaFolder[]
  defaultFolder?: MediaFolder
  onOpenChange: (open: boolean) => void
  onUpload: (assets: AdminMediaAsset[]) => void
  onCreateFolder?: (name: string) => Promise<MediaFolder | null>
}

export function MediaUploadDialog({
  open,
  folders,
  defaultFolder,
  onOpenChange,
  onUpload,
  onCreateFolder,
}: MediaUploadDialogProps) {
  const fallbackFolder = defaultFolder ?? folders[0]?.id ?? ""
  const [selectedFolder, setSelectedFolder] =
    useState<MediaFolder>(fallbackFolder)
  const [newFolderName, setNewFolderName] = useState("")
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)

  const folder = folders.some((item) => item.id === selectedFolder)
    ? selectedFolder
    : fallbackFolder
  const hasValidFolder = Boolean(
    folder && folders.some((item) => item.id === folder)
  )

  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim()
    if (!trimmed || !onCreateFolder || isCreatingFolder) return
    setIsCreatingFolder(true)
    const createdId = await onCreateFolder(trimmed).catch(() => null)
    setIsCreatingFolder(false)
    if (createdId) {
      setSelectedFolder(createdId)
      setNewFolderName("")
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen && defaultFolder) {
          setSelectedFolder(defaultFolder)
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden sm:max-w-2xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>Upload Media Assets</DialogTitle>
          <DialogDescription>
            Upload images, videos, or audio files directly to ImageKit CDN.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto py-1 pr-1">
          <div className="space-y-2">
            <Label className="text-xs">Destination Folder</Label>
            {folders.length > 0 ? (
              <Select
                value={folder}
                onValueChange={(val) => {
                  if (val) setSelectedFolder(val as MediaFolder)
                }}
              >
                <SelectTrigger className="h-9 w-full text-xs">
                  <SelectValue>
                    {hasValidFolder
                      ? getMediaFolderLabel(folders, folder)
                      : "Select a folder..."}
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup>
                  {folders.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            ) : (
              <p className="text-xs text-muted-foreground">
                No folders yet. Create a folder below before uploading files.
              </p>
            )}

            {onCreateFolder && (
              <InputGroup>
                <InputGroupInput
                  nativeInput
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      void handleCreateFolder()
                    }
                  }}
                  placeholder="Or create a new folder..."
                  className="text-xs"
                />
                <InputGroupAddon align="inline-end" className="gap-1.5">
                  <div className="h-4 w-px bg-border" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!newFolderName.trim() || isCreatingFolder}
                    onClick={() => void handleCreateFolder()}
                    className="h-7 shrink-0 gap-1.5 rounded-md px-2.5 text-xs font-medium text-foreground"
                  >
                    <FolderPlus className="size-3.5" />
                    <span>{isCreatingFolder ? "Creating..." : "Create"}</span>
                  </Button>
                </InputGroupAddon>
              </InputGroup>
            )}
          </div>

          {hasValidFolder ? (
            <FileUpload
              className="w-full min-w-0"
              storageKey={null}
              maxFiles={10}
              maxSizeMB={25}
              allowedMimes={["image/*", "video/*", "audio/*"]}
              dropzoneTitle="Drop images, videos, or audio here or click to browse"
              onUpload={async ({ item, signal, onProgress }) => {
                if (!item.rawFile) {
                  throw new Error("Missing file payload")
                }
                const uploaded = await uploadToImageKit(item.rawFile, {
                  folder,
                  signal,
                  onProgress,
                })
                onProgress(100, item.speedMBs || 1)
                const asset = uploadedResultToMediaAsset(
                  uploaded,
                  item.rawFile,
                  folder
                )
                onUpload([asset])
                return { serverId: uploaded.fileId }
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-10 text-center">
              <p className="text-xs font-medium text-foreground">
                Select or create a destination folder first
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Files must be uploaded into a folder so your Media Library stays
                organized.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
