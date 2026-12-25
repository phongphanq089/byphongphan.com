import { cn } from "@/shared/lib/utils"

export interface CategoryNotFoundSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryNotFoundSchematic({
  active,
  className,
}: CategoryNotFoundSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[215px] flex-col items-center gap-2 rounded-lg border border-border bg-card px-4 py-3.5 text-center select-none",
        active && "border-foreground/25",
        className
      )}
    >
      <span className="font-mono text-xl font-bold tracking-tight text-foreground">
        404
      </span>
      <span className="text-[11px] text-muted-foreground">Page not found</span>
      <span className="inline-flex h-6 items-center rounded-md border border-border bg-background px-2.5 text-[10px] font-medium text-foreground">
        Go home
      </span>
    </div>
  )
}
