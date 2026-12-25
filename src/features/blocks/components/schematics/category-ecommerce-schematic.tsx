import { cn } from "@/shared/lib/utils"

export interface CategoryEcommerceSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryEcommerceSchematic({
  active,
  className,
}: CategoryEcommerceSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[215px] items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-xs select-none",
        active && "border-foreground/25",
        className
      )}
    >
      <div className="size-14 shrink-0 rounded-md border border-border bg-muted/50" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-medium text-foreground">
            Desk Lamp
          </span>
          <span className="font-mono text-[10px] text-foreground">$120</span>
        </div>
        <div className="h-1.5 w-3/4 rounded-sm bg-muted-foreground/25" />
        <span className="mt-0.5 inline-flex h-5 w-fit items-center rounded-sm bg-foreground px-2 text-[9.5px] font-medium text-background">
          Add to cart
        </span>
      </div>
    </div>
  )
}
