import { createServerFn } from "@tanstack/react-start"

import {
  createMediaAssetsSchema,
  createMediaFolderSchema,
  deleteMediaAssetsSchema,
  deleteMediaFolderSchema,
  moveMediaAssetsSchema,
  renameMediaFolderSchema,
  updateMediaAssetSchema,
} from "@/admin/features/media/media.validate"
import type {
  AdminMediaAsset,
  AdminMediaFolder,
} from "@/admin/features/media/types"
import { createUniqueFolderSlug } from "@/admin/features/media/utils"
import type { mediaAssets, mediaFolders } from "@/db/schema"

import { requireAdminSessionFn } from "./auth"
import { deleteImageKitFile, deleteImageKitFolder } from "./imagekit"

export interface MediaLibraryData {
  assets: AdminMediaAsset[]
  folders: AdminMediaFolder[]
}

function mapAssetRow(row: typeof mediaAssets.$inferSelect): AdminMediaAsset {
  return {
    id: row.id,
    name: row.name,
    fileName: row.fileName,
    kind: row.kind,
    mimeType: row.mimeType,
    folder: row.folderId ?? "",
    url: row.url,
    thumbnailUrl: row.thumbnailUrl ?? undefined,
    sizeBytes: row.sizeBytes,
    width: row.width ?? undefined,
    height: row.height ?? undefined,
    durationSeconds: row.durationSeconds ?? undefined,
    altText: row.altText,
    usedInCount: row.usedInCount,
    createdAt: row.createdAt.toISOString(),
  }
}

function mapFolderRow(row: typeof mediaFolders.$inferSelect): AdminMediaFolder {
  return {
    id: row.id,
    name: row.name,
  }
}

export async function readMediaLibraryFromDb(): Promise<MediaLibraryData> {
  const [{ asc, desc }, { db }, { mediaAssets, mediaFolders }] =
    await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

  const [folderRows, assetRows] = await Promise.all([
    db.select().from(mediaFolders).orderBy(asc(mediaFolders.createdAt)),
    db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt)),
  ])

  return {
    folders: folderRows.map(mapFolderRow),
    assets: assetRows.map(mapAssetRow),
  }
}

export const getMediaLibraryFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<MediaLibraryData> => {
    await requireAdminSessionFn()
    return readMediaLibraryFromDb()
  }
)

export const createMediaAssetsFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => createMediaAssetsSchema.parse(data))
  .handler(async ({ data }): Promise<AdminMediaAsset[]> => {
    await requireAdminSessionFn()

    const [{ db }, { mediaAssets, mediaFolders }] = await Promise.all([
      import("@/db"),
      import("@/db/schema"),
    ])

    const existingFolders = await db
      .select({ id: mediaFolders.id })
      .from(mediaFolders)
    const existingFolderIds = new Set(existingFolders.map((item) => item.id))

    const inserted = await db
      .insert(mediaAssets)
      .values(
        data.map((item) => ({
          id: item.id,
          name: item.name,
          fileName: item.fileName,
          kind: item.kind,
          mimeType: item.mimeType,
          folderId:
            item.folder && existingFolderIds.has(item.folder)
              ? item.folder
              : null,
          url: item.url,
          thumbnailUrl: item.thumbnailUrl ?? null,
          sizeBytes: item.sizeBytes,
          width: item.width ?? null,
          height: item.height ?? null,
          durationSeconds: item.durationSeconds ?? null,
          altText: item.altText,
          usedInCount: 0,
        }))
      )
      .onConflictDoNothing()
      .returning()

    return inserted.map(mapAssetRow)
  })

export const updateMediaAssetFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => updateMediaAssetSchema.parse(data))
  .handler(async ({ data }): Promise<AdminMediaAsset> => {
    await requireAdminSessionFn()

    const [{ eq }, { db }, { mediaAssets }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [updated] = await db
      .update(mediaAssets)
      .set({
        name: data.name,
        altText: data.altText,
        folderId: data.folder || null,
        updatedAt: new Date(),
      })
      .where(eq(mediaAssets.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Media asset not found")
    }

    return mapAssetRow(updated)
  })

export const moveMediaAssetsFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => moveMediaAssetsSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ inArray }, { db }, { mediaAssets }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db
      .update(mediaAssets)
      .set({
        folderId: data.targetFolderId || null,
        updatedAt: new Date(),
      })
      .where(inArray(mediaAssets.id, data.ids))
  })

export const deleteMediaAssetsFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteMediaAssetsSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    await Promise.allSettled(data.ids.map((id) => deleteImageKitFile(id)))

    const [{ inArray }, { db }, { mediaAssets }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    await db.delete(mediaAssets).where(inArray(mediaAssets.id, data.ids))
  })

export const createMediaFolderFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => createMediaFolderSchema.parse(data))
  .handler(async ({ data }): Promise<AdminMediaFolder> => {
    await requireAdminSessionFn()

    const [{ db }, { mediaFolders }] = await Promise.all([
      import("@/db"),
      import("@/db/schema"),
    ])

    const existingRows = await db
      .select({ id: mediaFolders.id })
      .from(mediaFolders)
    const id = createUniqueFolderSlug(
      data.name,
      existingRows.map((row) => row.id)
    )

    if (!id) {
      throw new Error("Invalid folder name")
    }

    const [created] = await db
      .insert(mediaFolders)
      .values({
        id,
        name: data.name,
      })
      .returning()

    return mapFolderRow(created)
  })

export const renameMediaFolderFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => renameMediaFolderSchema.parse(data))
  .handler(async ({ data }): Promise<AdminMediaFolder> => {
    await requireAdminSessionFn()

    const [{ eq }, { db }, { mediaFolders }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const [updated] = await db
      .update(mediaFolders)
      .set({
        name: data.name,
        updatedAt: new Date(),
      })
      .where(eq(mediaFolders.id, data.id))
      .returning()

    if (!updated) {
      throw new Error("Folder not found")
    }

    return mapFolderRow(updated)
  })

export const deleteMediaFolderFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteMediaFolderSchema.parse(data))
  .handler(async ({ data }): Promise<void> => {
    await requireAdminSessionFn()

    const [{ eq }, { db }, { mediaAssets, mediaFolders }] = await Promise.all([
      import("drizzle-orm"),
      import("@/db"),
      import("@/db/schema"),
    ])

    const assetsInFolder = await db
      .select({ id: mediaAssets.id })
      .from(mediaAssets)
      .where(eq(mediaAssets.folderId, data.id))
      .limit(1)

    if (data.reassignToId) {
      await db
        .update(mediaAssets)
        .set({
          folderId: data.reassignToId,
          updatedAt: new Date(),
        })
        .where(eq(mediaAssets.folderId, data.id))
    } else if (assetsInFolder.length === 0) {
      // Only remove the ImageKit folder when no assets depend on its CDN URLs.
      const cleanId = data.id.replace(/^\/+|\/+$/g, "")
      if (cleanId) {
        await deleteImageKitFolder(`/byphongphan/${cleanId}`).catch(
          () => undefined
        )
      }
    }

    await db.delete(mediaFolders).where(eq(mediaFolders.id, data.id))
  })
