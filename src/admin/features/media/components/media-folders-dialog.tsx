import { Check, Folder, FolderPlus, Pencil, Trash2, X } from "lucide-react"
import { useState } from "react"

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
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/core/select"

import type { AdminMediaFolder, MediaFolder } from "../types"

interface MediaFoldersDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  folders: AdminMediaFolder[]
  folderCounts: Record<string, number>
  onCreateFolder: (name: string) => void
  onRenameFolder: (id: MediaFolder, name: string) => void
  onDeleteFolder: (id: MediaFolder, reassignToId?: MediaFolder) => void
}

export function MediaFoldersDialog({
  open,
  onOpenChange,
  folders,
  folderCounts,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}: MediaFoldersDialogProps) {
  const [newName, setNewName] = useState("")
  const [editingId, setEditingId] = useState<MediaFolder | null>(null)
  const [editingName, setEditingName] = useState("")
  const [deletingId, setDeletingId] = useState<MediaFolder | null>(null)
  const [reassignTargetId, setReassignTargetId] = useState<MediaFolder>("")

  const resetLocalState = () => {
    setNewName("")
    setEditingId(null)
    setEditingName("")
    setDeletingId(null)
    setReassignTargetId("")
  }

  const handleCreate = () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    onCreateFolder(trimmed)
    setNewName("")
  }

  const startEditing = (folder: AdminMediaFolder) => {
    setDeletingId(null)
    setEditingId(folder.id)
    setEditingName(folder.name)
  }

  const commitEditing = () => {
    if (!editingId) return
    const trimmed = editingName.trim()
    if (trimmed) {
      onRenameFolder(editingId, trimmed)
    }
    setEditingId(null)
    setEditingName("")
  }

  const startDeleting = (folder: AdminMediaFolder) => {
    const count = folderCounts[folder.id] ?? 0
    if (count === 0) {
      onDeleteFolder(folder.id)
      return
    }
    const fallback = folders.find((item) => item.id !== folder.id)
    setEditingId(null)
    setDeletingId(folder.id)
    setReassignTargetId(fallback?.id ?? "")
  }

  const commitDelete = () => {
    if (!deletingId) return
    onDeleteFolder(deletingId, reassignTargetId || undefined)
    setDeletingId(null)
    setReassignTargetId("")
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) resetLocalState()
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage Media Folders</DialogTitle>
          <DialogDescription>
            Create, rename, or remove folders to keep your media library
            organized.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="flex items-center gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleCreate()
                }
              }}
              placeholder="New folder name (e.g. Case Studies)..."
              className="h-9 flex-1 text-xs"
            />
            <Button
              type="button"
              size="sm"
              disabled={!newName.trim()}
              onClick={handleCreate}
              className="h-9 gap-1.5 px-3 text-xs"
            >
              <FolderPlus className="size-3.5" />
              <span>Add Folder</span>
            </Button>
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {folders.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border/70 bg-muted/15 px-3 py-6 text-center text-xs text-muted-foreground">
                No folders yet. Add a folder above to organize your media.
              </div>
            ) : (
              folders.map((folder) => {
                const count = folderCounts[folder.id] ?? 0
                const isEditing = editingId === folder.id
                const isDeleting = deletingId === folder.id
                const otherFolders = folders.filter(
                  (item) => item.id !== folder.id
                )

                return (
                  <div
                    key={folder.id}
                    className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      {isEditing ? (
                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          <Input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                commitEditing()
                              } else if (e.key === "Escape") {
                                setEditingId(null)
                                setEditingName("")
                              }
                            }}
                            autoFocus
                            className="h-7 flex-1 text-xs"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={commitEditing}
                            aria-label="Save folder name"
                            className="size-7 text-emerald-600 hover:text-emerald-700"
                          >
                            <Check className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => {
                              setEditingId(null)
                              setEditingName("")
                            }}
                            aria-label="Cancel rename"
                            className="size-7 text-muted-foreground"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <Folder className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate text-xs font-medium text-foreground">
                              {folder.name}
                            </span>
                            <span className="hidden truncate font-mono text-[11px] text-muted-foreground sm:inline">
                              /{folder.id}
                            </span>
                            <Badge
                              variant="secondary"
                              className="h-4 min-w-5 px-1.5 text-[10px] tabular-nums"
                            >
                              {count}
                            </Badge>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => startEditing(folder)}
                              aria-label={`Rename ${folder.name}`}
                              className="size-7 text-muted-foreground hover:text-foreground"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => startDeleting(folder)}
                              aria-label={`Delete ${folder.name}`}
                              className="size-7 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>

                    {isDeleting && otherFolders.length > 0 && (
                      <div className="mt-2.5 flex flex-col gap-2 border-t border-border/60 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[11px] text-muted-foreground">
                          Move {count} asset(s) to:
                        </p>
                        <div className="flex items-center gap-1.5">
                          <Select
                            value={reassignTargetId}
                            onValueChange={(val) => {
                              if (val) setReassignTargetId(val)
                            }}
                          >
                            <SelectTrigger className="h-7 w-36 text-xs">
                              <SelectValue>
                                {otherFolders.find(
                                  (item) => item.id === reassignTargetId
                                )?.name ?? "Select folder"}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectPopup>
                              {otherFolders.map((item) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name}
                                </SelectItem>
                              ))}
                            </SelectPopup>
                          </Select>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={commitDelete}
                            className="h-7 px-2.5 text-[11px]"
                          >
                            Move &amp; Delete
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingId(null)}
                            className="h-7 px-2 text-[11px]"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                    {isDeleting && otherFolders.length === 0 && (
                      <div className="mt-2.5 flex flex-col gap-2 border-t border-border/60 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[11px] text-muted-foreground">
                          Remove folder? {count} asset(s) will become
                          unfoldered.
                        </p>
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={commitDelete}
                            className="h-7 px-2.5 text-xs"
                          >
                            Remove
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingId(null)}
                            className="h-7 px-2 text-xs"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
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
