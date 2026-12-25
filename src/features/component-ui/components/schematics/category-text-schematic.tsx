import { cn } from "@/shared/lib/utils"

export interface CategoryTextSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryTextSchematic({
  active,
  className,
}: CategoryTextSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[220px] flex-col items-center gap-2 select-none",
        active && "opacity-100",
        className
      )}
    >
      <div className="flex items-center gap-0.5 font-mono text-base font-semibold tracking-tight text-foreground">
        <span>Typography</span>
        <span className="inline-block h-4 w-[1.5px] bg-foreground" />
      </div>
      <span className="relative pb-1 text-xs text-muted-foreground">
        Kinetic motion
        <span className="absolute bottom-0 left-0 h-px w-full bg-foreground/40" />
      </span>
    </div>
  )
}
