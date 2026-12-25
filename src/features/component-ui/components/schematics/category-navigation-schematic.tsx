import { cn } from "@/shared/lib/utils"

export interface CategoryNavigationSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryNavigationSchematic({
  active,
  className,
}: CategoryNavigationSchematicProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[220px] flex-col gap-3 select-none",
        active && "opacity-100",
        className
      )}
    >
      <div className="flex items-center justify-center gap-4 border-b border-border text-xs">
        <span className="relative py-2 font-medium text-foreground">
          Overview
          <span className="absolute right-0 -bottom-px left-0 h-[2px] bg-foreground" />
        </span>
        <span className="py-2 text-muted-foreground">Components</span>
        <span className="py-2 text-muted-foreground">Blocks</span>
      </div>
      <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] text-muted-foreground">
        <span>Home</span>
        <span>/</span>
        <span>UI</span>
        <span>/</span>
        <span className="text-foreground">Tabs</span>
      </div>
    </div>
  )
}
