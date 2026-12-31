import type { AdminMediaFolder, MediaFolder } from "./types"

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}

export function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return "0:00"
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

export const DEFAULT_MEDIA_FOLDERS: AdminMediaFolder[] = [
  { id: "blog", name: "Blog Covers" },
  { id: "og-icons", name: "OG & Icons" },
  { id: "projects", name: "Projects" },
  { id: "videos", name: "Videos" },
  { id: "audio", name: "Audio & Tracks" },
]

export const MEDIA_FOLDER_LABELS: Record<string, string> = Object.fromEntries(
  DEFAULT_MEDIA_FOLDERS.map((folder) => [folder.id, folder.name])
)

export function getMediaFolderLabel(
  folders: AdminMediaFolder[],
  folderId: MediaFolder
): string {
  const clean = folderId?.trim()
  if (!clean) return "General"
  return (
    folders.find((folder) => folder.id === clean)?.name ??
    MEDIA_FOLDER_LABELS[clean] ??
    clean
  )
}

export function getMediaPreviewUrl(
  url: string,
  thumbnailUrl?: string,
  width = 720
): string {
  if (url.includes("ik.imagekit.io")) {
    if (url.includes("tr=")) return url
    const sep = url.includes("?") ? "&" : "?"
    return `${url}${sep}tr=w-${width},f-auto,q-80`
  }
  if (thumbnailUrl && !thumbnailUrl.includes("ik_ml_thumbnail")) {
    return thumbnailUrl
  }
  return url
}

export function createUniqueFolderSlug(
  name: string,
  existingIds: Iterable<string>
): string {
  const base =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "folder"

  const used = new Set(existingIds)
  if (!used.has(base)) return base

  let suffix = 2
  while (used.has(`${base}-${suffix}`)) {
    suffix += 1
  }
  return `${base}-${suffix}`
}
