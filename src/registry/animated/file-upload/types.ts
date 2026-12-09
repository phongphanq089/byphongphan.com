export type UploadFileStatus =
  "queued" | "uploading" | "processing" | "reverting" | "done" | "error"

export type UploadMode = "simulated" | "xhr" | "error"

export interface UploadFileItem {
  id: string
  name: string
  ext: string
  mime: string
  size: number
  tint: string
  status: UploadFileStatus
  progress: number
  speedMBs: number
  rawFile?: File
  previewUrl?: string | null
  serverId?: string | null
  errorMessage?: string | null
  restored?: boolean
}

export interface SampleFileInput {
  id?: string
  name: string
  ext?: string
  mime: string
  size: number
  tint?: string
}

export type FileRejectionReason = "max-files" | "max-size" | "mime-type"

export interface FileRejection {
  fileName: string
  reason: FileRejectionReason
  message: string
}

export interface FileValidationState {
  isValid: boolean
  errors: FileRejection[]
  lastError: FileRejection | null
}

export interface UploadRequestContext {
  item: UploadFileItem
  signal: AbortSignal
  onProgress: (percent: number, speedMBs: number) => void
}

export interface UseFileUploadOptions {
  /** Initial files (e.g. restored from server/session). */
  initialFiles?: UploadFileItem[]
  /** Maximum number of files allowed in the queue. @default 5 */
  maxFiles?: number
  /** Maximum concurrent uploads. @default 2 */
  maxConcurrent?: number
  /** Maximum file size in MB. @default 5 */
  maxSizeMB?: number
  /** Allowed MIME patterns (e.g. `["image/*", "application/pdf"]`). @default ["*\/*"] */
  allowedMimes?: string[]
  /** Simulated server processing delay in ms. @default 900 */
  serverDelayMs?: number
  /** Upload mode when no custom `onUpload` is provided. @default "simulated" */
  mode?: UploadMode
  /** Endpoint URL when `mode === "xhr"`. @default "https://httpbin.org/post" */
  uploadUrl?: string
  /** Custom upload handler. Overrides `mode`. */
  onUpload?: (
    ctx: UploadRequestContext
  ) => Promise<{ serverId?: string } | void>
  /** Custom server revert handler for completed files. */
  onRevert?: (item: UploadFileItem) => Promise<void>
  /** Callback fired when a file is rejected by validation. */
  onReject?: (rejection: FileRejection) => void
  /** LocalStorage key for persisting completed files. Set to `null` to disable. */
  storageKey?: string | null
}
