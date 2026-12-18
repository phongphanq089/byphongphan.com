import axios from "axios"

import { getImageKitUploadAuthFn, IMAGEKIT_UPLOAD_URL } from "@/server/imagekit"

import type { AdminMediaAsset, MediaFolder, MediaKind } from "./types"

export interface ImageKitUploadResult {
  fileId: string
  name: string
  url: string
  thumbnailUrl?: string
  size: number
  width?: number
  height?: number
  filePath: string
}

export interface UploadToImageKitOptions {
  folder?: string
  signal?: AbortSignal
  onProgress?: (percent: number, speedMBs: number) => void
}

function detectMediaKind(mimeType: string): MediaKind {
  if (mimeType.startsWith("video/")) return "video"
  if (mimeType.startsWith("audio/")) return "audio"
  return "image"
}

export function uploadedResultToMediaAsset(
  uploaded: ImageKitUploadResult,
  file: File,
  folder: MediaFolder = "blog"
): AdminMediaAsset {
  const baseTitle = file.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())

  const kind = detectMediaKind(file.type)

  return {
    id: uploaded.fileId,
    name: baseTitle,
    fileName: uploaded.name,
    kind,
    mimeType: file.type || "image/*",
    folder,
    url: uploaded.url,
    thumbnailUrl:
      kind === "image" ? (uploaded.thumbnailUrl ?? uploaded.url) : undefined,
    sizeBytes: uploaded.size,
    width: uploaded.width,
    height: uploaded.height,
    altText: baseTitle,
    usedInCount: 0,
    createdAt: new Date().toISOString(),
  }
}

export async function uploadToImageKit(
  file: File,
  options?: string | UploadToImageKitOptions
): Promise<ImageKitUploadResult> {
  const opts: UploadToImageKitOptions =
    typeof options === "string" ? { folder: options } : (options ?? {})

  const auth = await getImageKitUploadAuthFn()

  const formData = new FormData()
  formData.append("file", file)
  formData.append("fileName", file.name)
  formData.append("publicKey", auth.publicKey)
  formData.append("signature", auth.signature)
  formData.append("expire", String(auth.expire))
  formData.append("token", auth.token)
  formData.append("useUniqueFileName", "true")

  const cleanSubfolder = opts.folder?.replace(/^\/+|\/+$/g, "")
  const targetFolder = cleanSubfolder
    ? `/byphongphan/${cleanSubfolder}`
    : "/byphongphan"
  formData.append("folder", targetFolder)

  const startedAt = Date.now()

  const response = await axios.post<ImageKitUploadResult>(
    IMAGEKIT_UPLOAD_URL,
    formData,
    {
      timeout: 60_000,
      signal: opts.signal,
      onUploadProgress: (event) => {
        if (!opts.onProgress) return
        const total = event.total || file.size || 1
        const percent = Math.min(99, Math.round((event.loaded / total) * 100))
        const elapsedSec = Math.max(0.1, (Date.now() - startedAt) / 1000)
        const speedMBs = Number(
          (event.loaded / (1024 * 1024) / elapsedSec).toFixed(2)
        )
        opts.onProgress(percent, speedMBs)
      },
    }
  )

  return response.data
}
