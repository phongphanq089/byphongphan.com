import { cn } from "@/shared/lib/utils"

export interface CategoryAuthSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryAuthSchematic({
  active,
  className,
}: CategoryAuthSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[205px] flex-col gap-2 rounded-lg border border-border bg-card p-3.5 shadow-xs select-none",
        active && "border-foreground/25",
        className
      )}
    >
      <div className="text-xs font-medium text-foreground">Sign in</div>
      <div className="space-y-1.5">
        <div className="flex h-6 items-center rounded-md border border-border bg-background px-2 font-mono text-[9.5px] text-muted-foreground">
          you@example.com
        </div>
        <div className="flex h-6 items-center gap-1 rounded-md border border-border bg-background px-2">
          <span className="size-1 rounded-full bg-foreground/60" />
          <span className="size-1 rounded-full bg-foreground/60" />
          <span className="size-1 rounded-full bg-foreground/60" />
          <span className="size-1 rounded-full bg-foreground/60" />
          <span className="size-1 rounded-full bg-foreground/60" />
        </div>
      </div>
      <div className="flex h-6 items-center justify-center rounded-md bg-foreground text-[10px] font-medium text-background">
        Continue
      </div>
    </div>
  )
}
