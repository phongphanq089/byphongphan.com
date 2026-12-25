import { cn } from "@/shared/lib/utils"

export interface CategoryApplicationSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryApplicationSchematic({
  active,
  className,
}: CategoryApplicationSchematicProps) {
  return (
    <div
      className={cn(
        "flex h-28 w-full max-w-[230px] overflow-hidden rounded-lg border border-border bg-card select-none",
        active && "border-foreground/25",
        className
      )}
    >
      <div className="flex w-14 flex-col gap-1.5 border-r border-border bg-muted/40 p-2">
        <div className="h-2 w-8 rounded-sm bg-foreground/75" />
        <div className="mt-1 space-y-1.5">
          <div className="h-1.5 w-full rounded-sm bg-foreground/25" />
          <div className="h-1.5 w-4/5 rounded-sm bg-muted-foreground/25" />
          <div className="h-1.5 w-3/4 rounded-sm bg-muted-foreground/25" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2.5">
        <div className="flex items-center justify-between">
          <div className="h-2 w-16 rounded-sm bg-foreground/80" />
          <div className="h-4 w-10 rounded-sm bg-foreground" />
        </div>
        <div className="grid flex-1 grid-cols-2 gap-1.5">
          <div className="rounded-sm border border-border bg-background p-1.5" />
          <div className="rounded-sm border border-border bg-background p-1.5" />
        </div>
      </div>
    </div>
  )
}
