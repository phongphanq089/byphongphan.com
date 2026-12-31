import { Folder, Music, Play } from "lucide-react"

import { AdminMediaThumbnail } from "@/admin"
import { Badge } from "@/shared/ui/core/badge"
import { Checkbox } from "@/shared/ui/core/checkbox"

import type { AdminMediaAsset, AdminMediaFolder } from "../types"
import {
  formatDuration,
  formatFileSize,
  getMediaFolderLabel,
  getMediaPreviewUrl,
} from "../utils"
import { MediaActionsMenu } from "./media-actions-menu"
import { MediaKindBadge } from "./media-kind-badge"

interface MediaGridProps {
  assets: AdminMediaAsset[]
  folders: AdminMediaFolder[]
  isRowSelected: (id: string) => boolean
  onToggleSelect: (id: string) => void
  onInspect: (asset: AdminMediaAsset) => void
  onDelete: (asset: AdminMediaAsset) => void
}

const AUDIO_WAVEFORM_HEIGHTS = [
  28, 52, 76, 44, 88, 62, 34, 92, 58, 74, 40, 82, 50, 68, 36, 56,
]

export function MediaGrid({
  assets,
  folders,
  isRowSelected,
  onToggleSelect,
  onInspect,
  onDelete,
}: MediaGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3 xl:grid-cols-4">
      {assets.map((asset) => {
        const selected = isRowSelected(asset.id)
        const folderLabel = getMediaFolderLabel(folders, asset.folder)

        return (
          <div
            key={asset.id}
            onClick={() => onInspect(asset)}
            className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-card transition-all duration-200 hover:border-foreground/20 hover:shadow-md/5 ${
              selected
                ? "border-primary ring-1 ring-primary/40"
                : "border-border/70"
            }`}
          >
            {/* Preview Stage — 16:9 full-bleed */}
            <div className="relative aspect-video w-full overflow-hidden border-b border-border/60 bg-zinc-950/90">
              {asset.kind === "image" ? (
                <AdminMediaThumbnail
                  src={getMediaPreviewUrl(asset.url, asset.thumbnailUrl, 720)}
                  alt={asset.altText}
                  title={asset.name}
                  className="size-full rounded-none border-0 bg-transparent transition-transform duration-300 group-hover:scale-[1.03]"
                  iconClassName="size-8"
                />
              ) : asset.kind === "video" ? (
                <div className="relative size-full bg-zinc-950">
                  {asset.thumbnailUrl && (
                    <img
                      src={asset.thumbnailUrl}
                      alt={asset.name}
                      className="size-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <span className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-xs transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 size-4 fill-current" />
                    </span>
                  </div>
                  {asset.durationSeconds && (
                    <span className="absolute right-2.5 bottom-2.5 rounded-md border border-white/15 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white tabular-nums backdrop-blur-xs">
                      {formatDuration(asset.durationSeconds)}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-emerald-500/15 via-zinc-900 to-zinc-950 px-4">
                  <div className="flex size-9 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                    <Music className="size-4" />
                  </div>
                  <div className="flex h-6 items-end gap-1" aria-hidden="true">
                    {AUDIO_WAVEFORM_HEIGHTS.map((height, index) => (
                      <span
                        key={index}
                        style={{ height: `${height}%` }}
                        className="w-1 rounded-full bg-emerald-500/50 transition-colors group-hover:bg-emerald-400/80"
                      />
                    ))}
                  </div>
                  {asset.durationSeconds && (
                    <span className="absolute right-2.5 bottom-2.5 rounded-md border border-white/15 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white tabular-nums backdrop-blur-xs">
                      {formatDuration(asset.durationSeconds)}
                    </span>
                  )}
                </div>
              )}

              {/* Top gradient scrim for crisp control/badge legibility */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/45 to-transparent" />

              {/* Top-left selection checkbox */}
              <div
                onClick={(e) => e.stopPropagation()}
                className={`absolute top-2.5 left-2.5 rounded-md border border-white/15 bg-zinc-950/75 p-1 shadow-xs backdrop-blur-md transition-opacity ${
                  selected
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
                }`}
              >
                <span className="inline-flex items-center justify-center">
                  <Checkbox
                    checked={selected}
                    onCheckedChange={() => onToggleSelect(asset.id)}
                    aria-label={`Select ${asset.name}`}
                  />
                </span>
              </div>

              {/* Top-right kind badge */}
              <div className="absolute top-2.5 right-2.5">
                <MediaKindBadge kind={asset.kind} overlay />
              </div>
            </div>

            {/* Card Body */}
            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[13px] font-medium text-foreground">
                    {asset.name}
                  </h3>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                    {asset.fileName}
                  </p>
                </div>

                <MediaActionsMenu
                  asset={asset}
                  onInspect={onInspect}
                  onDelete={onDelete}
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2.5 text-[11px] text-muted-foreground">
                <Badge
                  variant="outline"
                  className="max-w-[140px] gap-1 truncate px-2 py-0.5 text-[10px] font-normal"
                >
                  <Folder className="size-2.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{folderLabel}</span>
                </Badge>

                <span className="shrink-0 font-mono text-[11px] tabular-nums">
                  {asset.width && asset.height
                    ? `${asset.width}×${asset.height} · `
                    : ""}
                  {formatFileSize(asset.sizeBytes)}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
