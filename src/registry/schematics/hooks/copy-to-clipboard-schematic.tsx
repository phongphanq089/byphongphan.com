import { Copy } from "lucide-react"

export function CopyToClipboardSchematic() {
  return (
    <div className="flex h-32 w-full max-w-[260px] flex-col items-center justify-center gap-2.5 select-none">
      <div className="inline-flex items-center gap-1.5 rounded-sm border border-primary/30 px-3 py-1 font-mono text-[10px] font-semibold text-primary">
        <span className="size-1.5 rounded-full bg-primary" />
        Copied
      </div>
      <div className="flex w-full items-center justify-between rounded-sm border border-border/75 bg-card/90 px-3 py-2 font-mono text-xs text-muted-foreground shadow-xs">
        <span className="truncate text-[11px] text-foreground/90">
          npm install @pp/hooks
        </span>
        <Copy className="size-3.5 shrink-0 text-muted-foreground" />
      </div>
    </div>
  )
}

export default CopyToClipboardSchematic
