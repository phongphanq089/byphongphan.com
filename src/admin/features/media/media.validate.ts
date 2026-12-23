import { z } from "zod"

import { paginationInputSchema } from "@/shared/lib/pagination"

export const listMediaPageSchema = paginationInputSchema.extend({
  search: z.string().trim().optional().default(""),
  kind: z.enum(["all", "image", "video", "audio"]).optional().default("all"),
  folder: z.string().trim().optional().default("all"),
  sortBy: z
    .enum(["createdAt", "name", "sizeBytes", "kind"])
    .optional()
    .default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).optional().default("desc"),
})

export type ListMediaPageSchemaInput = z.infer<typeof listMediaPageSchema>

export const createMediaAssetSchema = z.object({
  id: z.string().trim().min(1, "Asset ID is required"),
  name: z.string().trim().min(1, "Asset name is required"),
  fileName: z.string().trim().min(1, "File name is required"),
  kind: z.enum(["image", "video", "audio"]),
  mimeType: z.string().trim().min(1, "MIME type is required"),
  folder: z.string().trim(),
  url: z.string().trim().min(1, "Asset URL is required"),
  thumbnailUrl: z.string().trim().optional(),
  sizeBytes: z.number().int().nonnegative(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  durationSeconds: z.number().int().nonnegative().optional(),
  altText: z.string().trim().default(""),
})

export const createMediaAssetsSchema = z
  .array(createMediaAssetSchema)
  .min(1, "At least one asset is required")

export const updateMediaAssetSchema = z.object({
  id: z.string().trim().min(1, "Asset ID is required"),
  name: z.string().trim().min(1, "Asset name is required"),
  altText: z.string().trim(),
  folder: z.string().trim(),
})

export const moveMediaAssetsSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one asset"),
  targetFolderId: z.string().trim().min(1, "Target folder is required"),
})

export const deleteMediaAssetsSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one asset"),
})

export const createMediaFolderSchema = z.object({
  name: z.string().trim().min(1, "Folder name is required"),
})

export const renameMediaFolderSchema = z.object({
  id: z.string().trim().min(1, "Folder ID is required"),
  name: z.string().trim().min(1, "Folder name is required"),
})

export const deleteMediaFolderSchema = z.object({
  id: z.string().trim().min(1, "Folder ID is required"),
  reassignToId: z.string().trim().optional(),
})

export type CreateMediaAssetInput = z.infer<typeof createMediaAssetSchema>
export type UpdateMediaAssetInput = z.infer<typeof updateMediaAssetSchema>
export type MoveMediaAssetsInput = z.infer<typeof moveMediaAssetsSchema>
export type DeleteMediaAssetsInput = z.infer<typeof deleteMediaAssetsSchema>
export type CreateMediaFolderInput = z.infer<typeof createMediaFolderSchema>
export type RenameMediaFolderInput = z.infer<typeof renameMediaFolderSchema>
export type DeleteMediaFolderInput = z.infer<typeof deleteMediaFolderSchema>
