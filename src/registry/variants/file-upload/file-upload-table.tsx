import {
  AlertTriangle,
  FileUp,
  RotateCcw,
  Trash2,
  Undo2,
  X,
} from "lucide-react"

import {
  FileStatusBadge,
  FileTypeIcon,
  formatBytes,
  type SampleFileInput,
  type UploadFileItem,
  useFileUpload,
} from "@/registry/animated/file-upload"
import { Button } from "@/registry/ui/button"

const INITIAL_FILES: UploadFileItem[] = [
  {
    id: "tbl-doc",
    name: "document.pdf",
    ext: "PDF",
    mime: "application/pdf",
    size: 516340,
    tint: "#D92D20",
    status: "done",
    progress: 100,
    speedMBs: 0,
    serverId: "srv_104_pdf",
  },
  {
    id: "tbl-zip",
    name: "intro.zip",
    ext: "ZIP",
    mime: "application/zip",
    size: 246950,
    tint: "#F79009",
    status: "done",
    progress: 100,
    speedMBs: 0,
    serverId: "srv_209_zip",
  },
  {
    id: "tbl-xlsx",
    name: "conclusion.xlsx",
    ext: "XLSX",
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size: 344600,
    tint: "#079455",
    status: "done",
    progress: 100,
    speedMBs: 0,
    serverId: "srv_318_xlsx",
  },
]

const SAMPLE_ROW: SampleFileInput = {
  name: "release-notes.pdf",
  mime: "application/pdf",
  size: 1.6e6,
  tint: "#D92D20",
}

export function FileUploadTable() {
  const {
    queue,
    stats,
    isDragging,
    lastError,
    clearValidation,
    getInputProps,
    getDropzoneProps,
    openFileDialog,
    addSamples,
    removeFile,
    retryFile,
    revertFile,
    clearAll,
  } = useFileUpload({
    initialFiles: INITIAL_FILES,
    maxFiles: 8,
    maxConcurrent: 2,
    maxSizeMB: 10,
    storageKey: null,
  })

  return (
    <div
      {...getDropzoneProps({ clickable: false })}
      className={`w-full max-w-2xl space-y-3 rounded-xl border bg-card p-4 transition-colors ${
        isDragging ? "border-violet-500 bg-violet-500/5" : "border-border/80"
      }`}
    >
      <input {...getInputProps()} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">
            Files ({stats.total}/8)
          </span>
          {stats.active > 0 && (
            <span className="rounded-sm bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-violet-500">
              {stats.active} uploading
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => addSamples([SAMPLE_ROW])}
          >
            + Sample
          </Button>
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={openFileDialog}
          >
            <FileUp className="size-3.5" />
            Add files
          </Button>
          {queue.length > 0 && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={clearAll}
            >
              <Trash2 className="size-3.5" />
              Remove all
            </Button>
          )}
        </div>
      </div>

      {lastError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
        >
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="size-3.5 shrink-0" />
            {lastError.message}
          </span>
          <button
            type="button"
            onClick={clearValidation}
            aria-label="Dismiss error"
            className="cursor-pointer rounded-sm p-0.5 hover:bg-rose-500/15"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border/70">
        <table className="w-full min-w-[480px] text-left text-xs">
          <thead className="border-b border-border/60 bg-muted/40 text-[11px] font-medium text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Size</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {queue.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-8 text-center text-muted-foreground"
                >
                  Drop files anywhere here or click &ldquo;Add files&rdquo;.
                </td>
              </tr>
            ) : (
              queue.map((item) => (
                <tr key={item.id} className="hover:bg-muted/20">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <FileTypeIcon file={item} size={24} showPreview={false} />
                      <span className="max-w-44 truncate font-medium text-foreground">
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <FileStatusBadge item={item} />
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground">
                    {formatBytes(item.size)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      {item.status === "done" && item.serverId && (
                        <button
                          type="button"
                          onClick={() => revertFile(item)}
                          aria-label={`Revert ${item.name}`}
                          title="Revert from server"
                          className="inline-flex cursor-pointer items-center justify-center rounded-sm p-1 text-amber-500 transition-colors hover:bg-amber-500/15"
                        >
                          <Undo2 className="size-3.5" />
                        </button>
                      )}
                      {item.status === "error" && (
                        <button
                          type="button"
                          onClick={() => retryFile(item.id)}
                          aria-label={`Retry ${item.name}`}
                          title="Retry upload"
                          className="inline-flex cursor-pointer items-center justify-center rounded-sm p-1 text-violet-500 transition-colors hover:bg-violet-500/15"
                        >
                          <RotateCcw className="size-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFile(item.id)}
                        disabled={item.status === "reverting"}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-sm p-1 text-muted-foreground transition-colors hover:bg-rose-500/15 hover:text-rose-500 disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default FileUploadTable
