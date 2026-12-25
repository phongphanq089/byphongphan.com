import { cn } from "@/shared/lib/utils"

export interface CategoryCardSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryCardSchematic({
  active,
  className,
}: CategoryCardSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[210px] flex-col gap-2.5 rounded-lg border border-border bg-card p-3.5 shadow-xs transition-colors select-none",
        "group-hover:border-foreground/25",
        active && "border-foreground/25",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">Analytics</span>
        <span className="font-mono text-[10px] text-muted-foreground">
          +14%
        </span>
      </div>
      <div className="space-y-1.5">
        <div className="h-1.5 w-full rounded-sm bg-muted-foreground/25" />
        <div className="h-1.5 w-2/3 rounded-sm bg-muted-foreground/20" />
      </div>
    </div>
  )
}
