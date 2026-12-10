import { create } from "zustand"

import { MOCK_MEDIA_ASSETS } from "../features/media/mock-data"
import type {
  AdminMediaAsset,
  AdminMediaFolder,
  MediaFolder,
  MediaKind,
} from "../features/media/types"
import {
  createUniqueFolderSlug,
  DEFAULT_MEDIA_FOLDERS,
} from "../features/media/utils"

interface MediaLibraryState {
  assets: AdminMediaAsset[]
  folders: AdminMediaFolder[]
  addAssets: (uploaded: AdminMediaAsset[]) => void
  addFileAsAsset: (file: File, folder?: MediaFolder) => AdminMediaAsset
  updateAssetMetadata: (
    id: string,
    updates: Pick<AdminMediaAsset, "name" | "altText" | "folder">
  ) => void
  removeAsset: (id: string) => void
  removeAssets: (ids: string[]) => void
  moveAssetsToFolder: (ids: string[], targetFolderId: MediaFolder) => void
  createFolder: (name: string) => MediaFolder | null
  renameFolder: (id: MediaFolder, name: string) => void
  deleteFolder: (id: MediaFolder, reassignToId?: MediaFolder) => void
}

function detectMediaKind(mimeType: string): MediaKind {
  if (mimeType.startsWith("video/")) return "video"
  if (mimeType.startsWith("audio/")) return "audio"
  return "image"
}

function formatAssetTitle(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^/.]+$/, "")
  return withoutExt
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export const useMediaLibraryStore = create<MediaLibraryState>((set, get) => ({
  assets: MOCK_MEDIA_ASSETS,
  folders: DEFAULT_MEDIA_FOLDERS,

  addAssets: (uploaded) =>
    set((state) => ({
      assets: [...uploaded, ...state.assets],
    })),

  addFileAsAsset: (file, folder) => {
    const previewUrl = URL.createObjectURL(file)
    const fallbackFolder = folder ?? get().folders[0]?.id ?? "blog"
    const title = formatAssetTitle(file.name)
    const created: AdminMediaAsset = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: title,
      fileName: file.name,
      kind: detectMediaKind(file.type),
      mimeType: file.type || "application/octet-stream",
      folder: fallbackFolder,
      url: previewUrl,
      thumbnailUrl: file.type.startsWith("image/") ? previewUrl : undefined,
      sizeBytes: file.size,
      altText: title,
      usedInCount: 0,
      createdAt: new Date().toISOString(),
    }

    set((state) => ({
      assets: [created, ...state.assets],
    }))
    return created
  },

  updateAssetMetadata: (id, updates) =>
    set((state) => ({
      assets: state.assets.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),

  removeAsset: (id) =>
    set((state) => ({
      assets: state.assets.filter((item) => item.id !== id),
    })),

  removeAssets: (ids) => {
    const idSet = new Set(ids)
    set((state) => ({
      assets: state.assets.filter((item) => !idSet.has(item.id)),
    }))
  },

  moveAssetsToFolder: (ids, targetFolderId) => {
    const idSet = new Set(ids)
    set((state) => ({
      assets: state.assets.map((item) =>
        idSet.has(item.id) ? { ...item, folder: targetFolderId } : item
      ),
    }))
  },

  createFolder: (name) => {
    const trimmed = name.trim()
    if (!trimmed) return null

    const { folders } = get()
    const existingMatch = folders.find(
      (folder) => folder.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (existingMatch) return existingMatch.id

    const newId = createUniqueFolderSlug(
      trimmed,
      folders.map((folder) => folder.id)
    )
    set({
      folders: [...folders, { id: newId, name: trimmed }],
    })
    return newId
  },

  renameFolder: (id, name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    set((state) => ({
      folders: state.folders.map((folder) =>
        folder.id === id ? { ...folder, name: trimmed } : folder
      ),
    }))
  },

  deleteFolder: (id, reassignToId) =>
    set((state) => ({
      assets: reassignToId
        ? state.assets.map((item) =>
            item.folder === id ? { ...item, folder: reassignToId } : item
          )
        : state.assets,
      folders: state.folders.filter((folder) => folder.id !== id),
    })),
}))
