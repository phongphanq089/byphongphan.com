import {
  Check,
  Folder,
  FolderCog,
  FolderOpen,
  FolderPlus,
  RotateCcw,
  Search,
  X,
} from "lucide-react"
import { useState } from "react"

import { AdminViewModeToggle } from "@/admin"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import { Checkbox } from "@/shared/ui/core/checkbox"
import { Input } from "@/shared/ui/core/input"

import type {
  AdminMediaFolder,
  MediaFilterState,
  MediaFolder,
  MediaTab,
  MediaViewMode,
} from "../types"

interface MediaToolbarProps {
  filters: MediaFilterState
  viewMode: MediaViewMode
  counts: Record<MediaTab, number>
  folders: AdminMediaFolder[]
  folderCounts: Record<string, number>
  totalAssetsCount: number
  isAllPageSelected: boolean
  isSomePageSelected: boolean
  onToggleSelectAllPage: () => void
  onFiltersChange: (next: MediaFilterState) => void
  onViewModeChange: (mode: MediaViewMode) => void
  onCreateFolder: (
    name: string
  ) => Promise<MediaFolder | null> | MediaFolder | null
  onOpenManageFolders: () => void
  onReset: () => void
}

const TAB_ITEMS: { value: MediaTab; label: string }[] = [
  { value: "all", label: "All Media" },
  { value: "image", label: "Images" },
  { value: "video", label: "Videos" },
  { value: "audio", label: "Audio" },
]

export function MediaToolbar({
  filters,
  viewMode,
  counts,
  folders,
  folderCounts,
  totalAssetsCount,
  isAllPageSelected,
  isSomePageSelected,
  onToggleSelectAllPage,
  onFiltersChange,
  onViewModeChange,
  onCreateFolder,
  onOpenManageFolders,
  onReset,
}: MediaToolbarProps) {
  const [isAddingFolder, setIsAddingFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")

  const hasActiveFilters =
    filters.search.trim().length > 0 || filters.folder !== "all"

  const handleQuickCreateFolder = async () => {
    const trimmed = newFolderName.trim()
    if (!trimmed) return
    const createdId = await onCreateFolder(trimmed)
    setNewFolderName("")
    setIsAddingFolder(false)
    if (createdId) {
      onFiltersChange({ ...filters, folder: createdId })
    }
  }

  return (
    <div className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {TAB_ITEMS.map((tab) => {
            const isActive = filters.tab === tab.value
            return (
              <Button
                key={tab.value}
                type="button"
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                onClick={() => onFiltersChange({ ...filters, tab: tab.value })}
                className="h-8 gap-1.5 px-2.5 text-xs"
              >
                <span>{tab.label}</span>
                <Badge
                  variant={isActive ? "outline" : "secondary"}
                  className="h-4 min-w-4 px-1 text-[10px] tabular-nums"
                >
                  {counts[tab.value]}
                </Badge>
              </Button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          {viewMode === "grid" && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border/70 bg-background px-2.5 py-1.5 text-xs text-muted-foreground select-none hover:text-foreground">
              <span className="inline-flex items-center justify-center">
                <Checkbox
                  checked={isAllPageSelected}
                  indeterminate={isSomePageSelected && !isAllPageSelected}
                  onCheckedChange={onToggleSelectAllPage}
                  aria-label="Select all media items on current page"
                />
              </span>
              <span>Select all</span>
            </label>
          )}
          <AdminViewModeToggle value={viewMode} onChange={onViewModeChange} />
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={(e) =>
              onFiltersChange({ ...filters, search: e.target.value })
            }
            placeholder="Search by title, filename, MIME type, or alt text..."
            className="h-9 pr-8 pl-8 text-xs"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onFiltersChange({ ...filters, search: "" })}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <div className="flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 gap-1.5 px-2.5 text-xs text-muted-foreground"
              onClick={onReset}
            >
              <RotateCcw className="size-3.5" />
              <span>Reset</span>
            </Button>
          </div>
        )}
      </div>

      {/* Quick Folder Strip */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <Button
          type="button"
          variant={filters.folder === "all" ? "secondary" : "outline"}
          size="sm"
          onClick={() => onFiltersChange({ ...filters, folder: "all" })}
          className="h-7 gap-1.5 rounded-full px-2.5 text-[11px]"
        >
          <FolderOpen className="size-3 text-muted-foreground" />
          <span>All Folders</span>
          <Badge
            variant={filters.folder === "all" ? "outline" : "secondary"}
            className="h-4 min-w-4 px-1 text-[10px] tabular-nums"
          >
            {totalAssetsCount}
          </Badge>
        </Button>

        {folders.map((folder) => {
          const isActive = filters.folder === folder.id
          return (
            <Button
              key={folder.id}
              type="button"
              variant={isActive ? "secondary" : "outline"}
              size="sm"
              onClick={() => onFiltersChange({ ...filters, folder: folder.id })}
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
              className="h-6 w-28 border-0 bg-transparent p-0 text-[11px] shadow-none focus-visible:ring-0"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={!newFolderName.trim()}
              onClick={handleQuickCreateFolder}
              aria-label="Create folder"
              className="size-5 rounded-full text-emerald-600 hover:text-emerald-700"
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
              className="size-5 rounded-full text-muted-foreground"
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

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onOpenManageFolders}
          className="ml-auto h-7 gap-1.5 px-2 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <FolderCog className="size-3.5" />
          <span>Manage</span>
        </Button>
      </div>
    </div>
  )
}
