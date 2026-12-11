import { useState } from "react"

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FileUpload,
  Label,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui"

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
}

export function MediaUploadDialog({
  open,
  folders,
  defaultFolder,
  onOpenChange,
  onUpload,
}: MediaUploadDialogProps) {
  const fallbackFolder = defaultFolder ?? folders[0]?.id ?? "blog"
  const [selectedFolder, setSelectedFolder] =
    useState<MediaFolder>(fallbackFolder)
  const folder = folders.some((item) => item.id === selectedFolder)
    ? selectedFolder
    : fallbackFolder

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
      <DialogContent className="overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Media Assets</DialogTitle>
          <DialogDescription>
            Upload images, videos, or audio files directly to ImageKit CDN.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <Label className="text-xs">Destination Folder</Label>
            <Select
              value={folder}
              onValueChange={(val) => {
                if (val) setSelectedFolder(val as MediaFolder)
              }}
            >
              <SelectTrigger className="h-9 w-full text-xs">
                <SelectValue>
                  {getMediaFolderLabel(folders, folder)}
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
          </div>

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
        </div>

        <DialogFooter>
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
