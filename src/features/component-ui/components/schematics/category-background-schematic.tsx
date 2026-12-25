import { cn } from "@/shared/lib/utils"

export interface CategoryBackgroundSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryBackgroundSchematic({
  active,
  className,
}: CategoryBackgroundSchematicProps) {
  return (
    <div
      className={cn(
        "relative flex h-24 w-full max-w-[220px] items-center justify-center overflow-hidden rounded-lg border border-border bg-card select-none",
        active && "border-foreground/30",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,color-mix(in_srgb,var(--foreground)_12%,transparent),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:20px_20px] opacity-40"
      />
      <span className="relative z-10 rounded-md border border-border bg-background/85 px-2.5 py-1 font-mono text-[10px] text-foreground backdrop-blur-sm">
        Surface Layer
      </span>
    </div>
  )
}
