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
import {
  deleteImageKitFile,
  deleteImageKitFolder,
  listImageKitRecursive,
} from "./imagekit"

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

export interface SyncImageKitResult {
  syncedFolders: number
  syncedAssets: number
  library: MediaLibraryData
}

function formatFolderLabel(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function detectSyncedMediaKind(
  mime?: string,
  fileType?: string
): "image" | "video" | "audio" {
  if (mime?.startsWith("video/") || fileType === "video") return "video"
  if (mime?.startsWith("audio/") || fileType === "audio") return "audio"
  return "image"
}

export const syncMediaFromImageKitFn = createServerFn({
  method: "POST",
}).handler(async (): Promise<SyncImageKitResult> => {
  await requireAdminSessionFn()

  const [{ db }, { mediaAssets, mediaFolders }] = await Promise.all([
    import("@/db"),
    import("@/db/schema"),
  ])

  const { folders, files } = await listImageKitRecursive("/byphongphan")

  const folderIds = new Set<string>()
  const folderValues: { id: string; name: string }[] = []

  for (const folder of folders) {
    const relative = folder.folderPath
      .replace(/^\/byphongphan\/?/, "")
      .replace(/\/+$/, "")
    const topSegment = relative.split("/")[0]?.trim()
    if (!topSegment || folderIds.has(topSegment)) continue
    folderIds.add(topSegment)
    folderValues.push({
      id: topSegment,
      name: formatFolderLabel(topSegment),
    })
  }

  let syncedFolders = 0
  if (folderValues.length > 0) {
    const insertedFolders = await db
      .insert(mediaFolders)
      .values(folderValues)
      .onConflictDoNothing()
      .returning({ id: mediaFolders.id })
    syncedFolders = insertedFolders.length
  }

  const allFolders = await db.select({ id: mediaFolders.id }).from(mediaFolders)
  const validFolderIds = new Set(allFolders.map((item) => item.id))

  let syncedAssets = 0
  if (files.length > 0) {
    const assetValues = files.map((file) => {
      const relative = file.filePath.replace(/^\/byphongphan\/?/, "")
      const segments = relative.split("/")
      const folderCandidate = segments.length > 1 ? segments[0] : null
      const folderId =
        folderCandidate && validFolderIds.has(folderCandidate)
          ? folderCandidate
          : null

      const kind = detectSyncedMediaKind(file.mime, file.fileType)
      const baseTitle = file.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())

      return {
        id: file.fileId,
        name: baseTitle || file.name,
        fileName: file.name,
        kind,
        mimeType: file.mime || `${kind}/*`,
        folderId,
        url: file.url,
        thumbnailUrl: kind === "image" ? (file.thumbnail ?? file.url) : null,
        sizeBytes: file.size ?? 0,
        width: file.width ?? null,
        height: file.height ?? null,
        durationSeconds: null,
        altText: baseTitle || file.name,
        usedInCount: 0,
      }
    })

    const insertedAssets = await db
      .insert(mediaAssets)
      .values(assetValues)
      .onConflictDoNothing()
      .returning({ id: mediaAssets.id })
    syncedAssets = insertedAssets.length
  }

  return {
    syncedFolders,
    syncedAssets,
    library: await readMediaLibraryFromDb(),
  }
})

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
