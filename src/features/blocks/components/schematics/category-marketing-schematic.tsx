import { cn } from "@/shared/lib/utils"

export interface CategoryMarketingSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryMarketingSchematic({
  active,
  className,
}: CategoryMarketingSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[220px] flex-col items-center gap-2.5 rounded-lg border border-border bg-card px-4 py-3.5 text-center select-none",
        active && "border-foreground/25",
        className
      )}
    >
      <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
        v2.0 Release
      </span>
      <div className="space-y-1">
        <div className="mx-auto h-2 w-32 rounded-sm bg-foreground/85" />
        <div className="mx-auto h-1.5 w-24 rounded-sm bg-muted-foreground/30" />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="inline-flex h-5 items-center rounded-sm bg-foreground px-2.5 text-[9.5px] font-medium text-background">
          Get started
        </span>
        <span className="inline-flex h-5 items-center rounded-sm border border-border px-2 text-[9.5px] text-foreground">
          Docs
        </span>
      </div>
    </div>
  )
}
