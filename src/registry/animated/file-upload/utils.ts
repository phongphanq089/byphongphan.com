import type { SampleFileInput, UploadFileItem } from "./types"

export const EXT_TINTS: Record<string, string> = {
  PNG: "#079455",
  JPG: "#079455",
  JPEG: "#079455",
  WEBP: "#079455",
  GIF: "#079455",
  SVG: "#079455",
  MP4: "#155EEF",
  MOV: "#155EEF",
  WEBM: "#155EEF",
  PDF: "#D92D20",
  DOC: "#2E90FA",
  DOCX: "#2E90FA",
  XLS: "#079455",
  XLSX: "#079455",
  CSV: "#079455",
  ZIP: "#F79009",
  EXE: "#E11D48",
  MP3: "#7A5AF8",
  WAV: "#7A5AF8",
  FIG: "#9333EA",
}

export const MIME_EXTENSION_MAP: Record<string, string[]> = {
  "image/*": ["PNG", "JPG", "JPEG", "WEBP", "GIF", "SVG"],
  "application/pdf": ["PDF"],
  "audio/*": ["MP3", "WAV"],
  "video/*": ["MP4", "MOV", "WEBM"],
  "application/x-msdownload": ["EXE"],
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1e3))} KB`
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function isMimeAllowed(
  file: Pick<UploadFileItem, "mime" | "ext">,
  allowedMimes: string[]
): boolean {
  if (allowedMimes.length === 0) return true
  const mime = (file.mime || "").toLowerCase()
  const ext = (file.ext || "").toUpperCase()

  for (const rawPattern of allowedMimes) {
    const pattern = rawPattern.trim()
    if (!pattern) continue
    if (pattern === "*/*") return true
    if (pattern.startsWith(".") && pattern.slice(1).toUpperCase() === ext) {
      return true
    }
    if (pattern.endsWith("/*")) {
      const prefix = pattern.slice(0, -1).toLowerCase()
      if (mime.startsWith(prefix)) return true
    } else if (mime === pattern.toLowerCase()) {
      return true
    }
    const mappedExts = MIME_EXTENSION_MAP[pattern]
    if (mappedExts?.includes(ext)) return true
  }

  return false
}

export function parseFileToItem(file: File): UploadFileItem {
  const parts = file.name.split(".")
  const ext = parts.length > 1 ? parts.pop()!.toUpperCase().slice(0, 4) : "FILE"
  const previewUrl = file.type?.startsWith("image/")
    ? URL.createObjectURL(file)
    : null

  return {
    id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    ext,
    mime: file.type || "application/octet-stream",
    size: file.size,
    tint: EXT_TINTS[ext] || "#64748b",
    status: "queued",
    progress: 0,
    speedMBs: 0,
    rawFile: file,
    previewUrl,
    serverId: null,
  }
}

export function parseSampleToItem(sample: SampleFileInput): UploadFileItem {
  const parts = sample.name.split(".")
  const ext =
    sample.ext ??
    (parts.length > 1 ? parts.pop()!.toUpperCase().slice(0, 4) : "FILE")

  return {
    id: `sample-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: sample.name,
    ext,
    mime: sample.mime,
    size: sample.size,
    tint: sample.tint ?? EXT_TINTS[ext] ?? "#64748b",
    status: "queued",
    progress: 0,
    speedMBs: 0,
    serverId: null,
  }
}

export function uploadFileWithXHR({
  url,
  file,
  onProgress,
  signal,
  headers = {},
  fieldName = "file",
}: {
  url: string
  file: File
  onProgress: (percent: number, loaded: number, total: number) => void
  signal?: AbortSignal
  headers?: Record<string, string>
  fieldName?: string
}): Promise<{ status: number; response: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", url, true)

    for (const [key, value] of Object.entries(headers)) {
      xhr.setRequestHeader(key, value)
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = (event.loaded / event.total) * 100
        onProgress(percent, event.loaded, event.total)
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ status: xhr.status, response: xhr.responseText })
      } else {
        reject(new Error(`HTTP ${xhr.status}: Upload rejected by server`))
      }
    }

    xhr.onerror = () => reject(new Error("Network or CORS error"))
    xhr.onabort = () => reject(new DOMException("Upload aborted", "AbortError"))

    if (signal) {
      signal.addEventListener("abort", () => xhr.abort(), { once: true })
    }

    const formData = new FormData()
    formData.append(fieldName, file)
    xhr.send(formData)
  })
}
