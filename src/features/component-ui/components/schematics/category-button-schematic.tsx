import { cn } from "@/shared/lib/utils"

export interface CategoryButtonSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryButtonSchematic({
  active,
  className,
}: CategoryButtonSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[220px] flex-wrap items-center justify-center gap-2 select-none",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex h-8 items-center rounded-md bg-foreground px-3 text-xs font-medium text-background transition-transform duration-200",
          "group-hover:-translate-y-0.5",
          active && "-translate-y-0.5"
        )}
      >
        Primary
      </span>
      <span className="inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground">
        Secondary
      </span>
      <span className="inline-flex h-8 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground">
        Ghost
      </span>
    </div>
  )
}
