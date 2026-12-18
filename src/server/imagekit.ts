/// <reference types="node" />

import { createServerFn } from "@tanstack/react-start"

import { requireAdminSessionFn } from "./auth"

const IMAGEKIT_API_BASE = "https://api.imagekit.io/v1"
export const IMAGEKIT_UPLOAD_URL =
  "https://upload.imagekit.io/api/v1/files/upload"

export interface ImageKitConfig {
  publicKey: string
  privateKey: string
  urlEndpoint: string
}

export interface ImageKitUploadAuth {
  token: string
  expire: number
  signature: string
  publicKey: string
  urlEndpoint: string
}

export function getImageKitConfig(): ImageKitConfig {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY?.trim()
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim()
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT?.trim().replace(
    /\/+$/,
    ""
  )

  const missing: string[] = []
  if (!publicKey) missing.push("IMAGEKIT_PUBLIC_KEY")
  if (!privateKey) missing.push("IMAGEKIT_PRIVATE_KEY")
  if (!urlEndpoint) missing.push("IMAGEKIT_URL_ENDPOINT")

  if (missing.length > 0) {
    throw new Error(
      `Missing ImageKit configuration (${missing.join(", ")}). Update .env and restart the dev server.`
    )
  }

  return {
    publicKey: publicKey!,
    privateKey: privateKey!,
    urlEndpoint: urlEndpoint!,
  }
}

/**
 * Generates short-lived upload authentication parameters for direct browser uploads.
 * `privateKey` never leaves the server.
 */
export async function createImageKitUploadAuth(
  expireSeconds = 300
): Promise<ImageKitUploadAuth> {
  const { createHmac, randomUUID } = await import("node:crypto")
  const { publicKey, privateKey, urlEndpoint } = getImageKitConfig()
  const token = randomUUID()
  const expire = Math.floor(Date.now() / 1000) + expireSeconds
  const signature = createHmac("sha1", privateKey)
    .update(token + expire)
    .digest("hex")

  return {
    token,
    expire,
    signature,
    publicKey,
    urlEndpoint,
  }
}

export async function deleteImageKitFile(fileId: string): Promise<void> {
  const { privateKey } = getImageKitConfig()
  const credentials = Buffer.from(`${privateKey}:`).toString("base64")

  const response = await fetch(
    `${IMAGEKIT_API_BASE}/files/${encodeURIComponent(fileId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    }
  )

  if (!response.ok && response.status !== 404) {
    const body = await response.text().catch(() => "")
    throw new Error(
      `ImageKit delete failed (${response.status}): ${body || response.statusText}`
    )
  }
}

export async function deleteImageKitFolder(folderPath: string): Promise<void> {
  const { privateKey } = getImageKitConfig()
  const credentials = Buffer.from(`${privateKey}:`).toString("base64")

  const response = await fetch(`${IMAGEKIT_API_BASE}/folder`, {
    method: "DELETE",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ folderPath }),
  })

  if (!response.ok && response.status !== 404) {
    const body = await response.text().catch(() => "")
    throw new Error(
      `ImageKit folder delete failed (${response.status}): ${body || response.statusText}`
    )
  }
}

export interface ImageKitFileItem {
  type: "file"
  fileId: string
  name: string
  filePath: string
  url: string
  thumbnail?: string
  size: number
  width?: number
  height?: number
  mime?: string
  fileType?: string
  createdAt?: string
}

export interface ImageKitFolderItem {
  type: "folder"
  name: string
  folderPath: string
}

export type ImageKitListItem = ImageKitFileItem | ImageKitFolderItem

export async function listImageKitItems(
  folderPath = "/byphongphan"
): Promise<ImageKitListItem[]> {
  const { privateKey } = getImageKitConfig()
  const credentials = Buffer.from(`${privateKey}:`).toString("base64")

  const params = new URLSearchParams({
    path: folderPath,
    includeFolder: "true",
    limit: "1000",
  })

  const response = await fetch(
    `${IMAGEKIT_API_BASE}/files?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    }
  )

  if (!response.ok) {
    const body = await response.text().catch(() => "")
    throw new Error(
      `ImageKit list failed (${response.status}): ${body || response.statusText}`
    )
  }

  return (await response.json()) as ImageKitListItem[]
}

export async function listImageKitRecursive(
  rootPath = "/byphongphan"
): Promise<{
  folders: ImageKitFolderItem[]
  files: ImageKitFileItem[]
}> {
  const folders: ImageKitFolderItem[] = []
  const files: ImageKitFileItem[] = []
  const visited = new Set<string>()
  const queue: string[] = [rootPath]

  while (queue.length > 0) {
    const currentPath = queue.shift()!
    if (visited.has(currentPath)) continue
    visited.add(currentPath)

    const items = await listImageKitItems(currentPath)
    for (const item of items) {
      if (item.type === "folder") {
        folders.push(item)
        if (!visited.has(item.folderPath)) {
          queue.push(item.folderPath)
        }
      } else if (item.type === "file") {
        files.push(item)
      }
    }
  }

  return { folders, files }
}

export const getImageKitUploadAuthFn = createServerFn({
  method: "GET",
}).handler(async () => {
  await requireAdminSessionFn()
  return createImageKitUploadAuth()
})
