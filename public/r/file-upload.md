# File Upload

> Multi-file concurrent upload queue with a real-time LED dot-matrix progress bar, MIME & size validation, AbortController cancellation, server-side revert, and session restore.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/file-upload.json
```

  
    
      - Install dependencies:
      ```bash
npm install motion lucide-react clsx tailwind-merge
```
      - Copy the component files into your project under <code>components/file-upload/</code>.
      ```tsx
// animated/file-upload/index.ts
export { CardMatrixSweep } from "./card-matrix-sweep"
export { DotMatrixProgress } from "./dot-matrix-progress"
export { FileStatusBadge, FileTypeIcon, OdometerRoll } from "./file-icon"
export { FileUpload, type FileUploadProps } from "./file-upload"
export type {
  FileRejection,
  FileRejectionReason,
  FileValidationState,
  SampleFileInput,
  UploadFileItem,
  UploadFileStatus,
  UploadMode,
  UploadRequestContext,
  UseFileUploadOptions,
} from "./types"
export { useFileUpload, type UseFileUploadReturn } from "./use-file-upload"
export {
  formatBytes,
  isMimeAllowed,
  parseFileToItem,
  parseSampleToItem,
  uploadFileWithXHR,
} from "./utils"

```
    
  

---

## Features

- **LED Dot-Matrix Progress**: Canvas-rendered pixel-grid progress bar with organic wave shimmer, frontier glow, scanner mode during server processing, and ambient unlit sparks.
- **Concurrency Scheduler**: Limits simultaneous uploads (`maxConcurrent`) and automatically promotes queued items as slots free up.
- **Independent State Machine**: Each item tracks `queued → uploading → processing → done | error | reverting` with its own `AbortController`, odometer percentage roll, and transfer speed.
- **Validation & Feedback**: Enforces `maxFiles`, `maxSizeMB`, and `allowedMimes` with tactile shake/refusal feedback.
- **Server Process & Revert**: Supports async `onUpload` / `uploadFileWithXHR` and `onRevert` for deleting uploaded files from the server.

---

## Usage

### Standalone

```tsx
import { FileUpload } from "@/components/file-upload"

export function Example() {
  return (
    <FileUpload
      maxFiles={5}
      maxConcurrent={2}
      maxSizeMB={10}
      allowedMimes={["image/*", "application/pdf"]}
      onUpload={async ({ item, signal, onProgress }) => {
        // Custom upload or XHR logic
      }}
      onRevert={async (item) => {
        await fetch(`/api/upload/${item.serverId}`, { method: "DELETE" })
      }}
    />
  )
}
```

### Headless Custom UI (`getInputProps` & `getDropzoneProps`)

`useFileUpload` is completely headless — you can attach `getInputProps()`, `getDropzoneProps()`, and `openFileDialog()` to any custom button, avatar uploader, table, or card grid without using `<FileUpload />`:

```tsx
import { useFileUpload } from "@/components/file-upload"

export function AvatarUploadExample() {
  const { queue, isValid, lastError, getInputProps, openFileDialog, removeFile } =
    useFileUpload({
      maxFiles: 1,
      maxSizeMB: 2,
      allowedMimes: ["image/*"],
    })

  const file = queue[0]

  return (
    <div className="space-y-2">
      <input {...getInputProps()} />
      <button type="button" onClick={openFileDialog}>
        {file?.previewUrl ? (
          <img src={file.previewUrl} alt={file.name} />
        ) : (
          "Upload Avatar"
        )}
      </button>
      {file && <button onClick={() => removeFile(file.id)}>Remove</button>}
      {!isValid && <p className="text-xs text-rose-500">{lastError?.message}</p>}
    </div>
  )
}
```

### External Hook (`useFileUpload`) with Validation & Toast

Use `useFileUpload` outside the component to read `isValid`, `errors`, `lastError`, or trigger notifications with `macToast`:

```tsx
import { FileUpload, useFileUpload } from "@/components/file-upload"
import { MacOSToaster, macToast } from "@/components/macos-toast"

export function ControlledUploadExample() {
  const upload = useFileUpload({
    maxFiles: 5,
    maxSizeMB: 5,
    allowedMimes: ["image/*", "application/pdf"],
    onReject: (rejection) => {
      macToast.error("Upload rejected", {
        description: rejection.message,
      })
    },
  })

  return (
    <div className="space-y-3">
      {/* Mount MacOSToaster once at your app root or layout */}
      <MacOSToaster />
      <FileUpload controller={upload} showValidationAlert={false} />
      {!upload.isValid && (
        <p className="text-xs text-rose-500">
          {upload.lastError?.message}
        </p>
      )}
    </div>
  )
}
```

### Uploading to a Real API

#### Option 1: Built-in XHR (`mode: "xhr"`)

The simplest way to POST `FormData` (under the `"file"` field) with real progress tracking and `AbortController` cancellation:

```tsx
const upload = useFileUpload({
  mode: "xhr",
  uploadUrl: "https://api.example.com/upload",
  maxFiles: 5,
  maxSizeMB: 10,
  onRevert: async (item) => {
    await fetch(`/api/upload/${item.serverId}`, { method: "DELETE" })
  },
})
```

#### Option 2: Custom `onUpload` (Auth Headers, Custom Field, or Presigned URL)

Use `onUpload` when you need custom headers, a specific `fieldName`, or your own upload client (e.g. `uploadFileWithXHR` or S3 presigned `fetch`):

```tsx
import { uploadFileWithXHR, useFileUpload } from "@/components/file-upload"

export function ApiUploadExample() {
  const { queue, getInputProps, openFileDialog, removeFile } = useFileUpload({
    maxFiles: 3,
    maxSizeMB: 10,
    allowedMimes: ["image/*", "application/pdf"],
    onUpload: async ({ item, signal, onProgress }) => {
      if (!item.rawFile) return

      const startedAt = performance.now()
      const res = await uploadFileWithXHR({
        url: "/api/files/upload",
        file: item.rawFile,
        fieldName: "avatar",
        headers: { Authorization: "Bearer YOUR_TOKEN" },
        signal,
        onProgress: (percent, loaded) => {
          const elapsedSec = Math.max(0.1, (performance.now() - startedAt) / 1000)
          const speedMBs = Number((loaded / 1e6 / elapsedSec).toFixed(1))
          onProgress(percent, speedMBs)
        },
      })

      const data = JSON.parse(res.response) as { id: string }
      return { serverId: data.id }
    },
    onRevert: async (item) => {
      if (!item.serverId) return
      await fetch(`/api/files/${item.serverId}`, { method: "DELETE" })
    },
  })

  return (
    <div>
      <input {...getInputProps()} />
      <button type="button" onClick={openFileDialog}>
        Select Files
      </button>
      {queue.map((item) => (
        <div key={item.id}>
          {item.name} — {item.status} ({item.progress}%)
          <button onClick={() => removeFile(item.id)}>Remove</button>
        </div>
      ))}
    </div>
  )
}
```

---

## Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `controller` | `UseFileUploadReturn` | `undefined` | Optional external controller returned by `useFileUpload()`. |
| `showValidationAlert` | `boolean` | `true` | Show inline validation alert banner when files are rejected. |
| `maxFiles` | `number` | `5` | Maximum number of files allowed in the queue. |
| `maxConcurrent` | `number` | `2` | Maximum number of concurrent uploads. |
| `maxSizeMB` | `number` | `5` | Maximum size per file in megabytes. |
| `allowedMimes` | `string[]` | `["*/*"]` | Allowed MIME patterns (e.g. `["image/*", "application/pdf"]`). |
| `mode` | `"simulated" \| "xhr" \| "error"` | `"simulated"` | Built-in transport mode when `onUpload` is not provided. |
| `uploadUrl` | `string` | `"https://httpbin.org/post"` | Target URL when `mode === "xhr"`. |
| `onUpload` | `(ctx: UploadRequestContext) => Promise<{ serverId?: string } \| void>` | `undefined` | Custom upload handler receiving `item`, `signal`, and `onProgress`. |
| `onRevert` | `(item: UploadFileItem) => Promise<void>` | `undefined` | Callback to revert/delete a completed file on the server. |
| `onReject` | `(rejection: FileRejection) => void` | `undefined` | Callback fired when a file fails validation. |
