import { cn } from "@/shared/lib/utils"

export interface CategoryDataDisplaySchematicProps {
  active?: boolean
  className?: string
}

export function CategoryDataDisplaySchematic({
  active,
  className,
}: CategoryDataDisplaySchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[220px] flex-col overflow-hidden rounded-lg border border-border bg-card select-none",
        active && "border-foreground/25",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-1.5 font-mono text-[10px] text-muted-foreground">
        <span>Component</span>
        <span>Status</span>
      </div>
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2 text-[11px]">
        <span className="font-medium text-foreground">CodeBlock</span>
        <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[9px] text-foreground">
          Ready
        </span>
      </div>
      <div className="flex items-center justify-between px-3 py-2 text-[11px]">
        <span className="text-muted-foreground">TimeScrubber</span>
        <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
          v1.2
        </span>
      </div>
    </div>
  )
}
