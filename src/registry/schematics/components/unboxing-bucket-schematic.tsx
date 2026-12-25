import { PackageOpen } from "lucide-react"

export function UnboxingBucketSchematic() {
  return (
    <div className="flex w-full max-w-[205px] flex-col items-center justify-center gap-2.5 select-none">
      <div className="flex items-center gap-2">
        <span className="rounded-sm border border-border bg-card px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
          ui/button
        </span>
        <span className="rounded-sm border border-border bg-card px-2 py-0.5 font-mono text-[10px] text-foreground">
          ui/tabs
        </span>
      </div>
      <div className="flex size-11 items-center justify-center rounded-lg border border-border bg-card shadow-xs">
        <PackageOpen className="size-5 text-foreground" strokeWidth={1.75} />
      </div>
    </div>
  )
}

export default UnboxingBucketSchematic
