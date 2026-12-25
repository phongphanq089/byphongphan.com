import { Upload } from "lucide-react"

export function FileUploadSchematic() {
  return (
    <div className="flex w-full max-w-[205px] flex-col gap-2 select-none">
      <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-background px-4 py-4 text-center">
        <Upload className="size-4 text-muted-foreground" />
        <span className="text-[11px] font-medium text-foreground">
          Drop files here
        </span>
        <span className="text-[10px] text-muted-foreground">
          PNG, SVG up to 4MB
        </span>
      </div>
    </div>
  )
}

export default FileUploadSchematic
