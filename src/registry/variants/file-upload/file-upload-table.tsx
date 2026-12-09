import { Trash2 } from "lucide-react"

import {
  FileTypeIcon,
  formatBytes,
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
  },
]

export function FileUploadTable() {
  const { queue, stats, getInputProps, openFileDialog, removeFile, clearAll } =
    useFileUpload({
      initialFiles: INITIAL_FILES,
      maxFiles: 8,
      maxSizeMB: 10,
      storageKey: null,
    })

  return (
    <div className="w-full max-w-xl space-y-3 rounded-2xl border border-border/80 bg-card p-4">
      <input {...getInputProps()} />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">
          Files ({stats.total})
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={openFileDialog}
          >
            Add files
          </Button>
          {queue.length > 0 && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={clearAll}
            >
              Remove all
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/70">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border/60 bg-muted/40 text-[11px] font-medium text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Size</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {queue.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-6 text-center text-muted-foreground"
                >
                  No files selected.
                </td>
              </tr>
            ) : (
              queue.map((item) => (
                <tr key={item.id} className="hover:bg-muted/20">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <FileTypeIcon file={item} size={22} showPreview={false} />
                      <span className="max-w-44 truncate font-medium text-foreground">
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-muted-foreground">
                    {item.ext}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-muted-foreground">
                    {item.status === "uploading"
                      ? `${item.progress}%`
                      : formatBytes(item.size)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => removeFile(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex cursor-pointer items-center justify-center rounded-md p-1 text-muted-foreground transition-colors hover:bg-rose-500/15 hover:text-rose-500"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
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
