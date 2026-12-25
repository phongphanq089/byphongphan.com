import { cn } from "@/shared/lib/utils"

export interface CategoryGlassSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryGlassSchematic({
  active,
  className,
}: CategoryGlassSchematicProps) {
  return (
    <div
      className={cn(
        "relative flex w-full max-w-[215px] flex-col items-center gap-2 py-2 select-none",
        className
      )}
    >
      {/* Quiet monochrome strip behind to reveal frosted translucency */}
      <div
        aria-hidden="true"
        className="absolute inset-x-3 top-5 h-12 rounded-md bg-foreground/[0.08] dark:bg-white/[0.08]"
      />
      <div className="relative z-10 flex h-7 w-36 items-center justify-between rounded-md border border-foreground/15 bg-background/70 px-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
        <span className="text-[11px] font-medium text-foreground">
          Liquid Glass
        </span>
        <span className="size-1.5 rounded-full bg-foreground" />
      </div>
      <div
        className={cn(
          "relative z-10 flex w-40 flex-col gap-1 rounded-lg border border-foreground/15 bg-background/75 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl transition-transform duration-300 dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
          "group-hover:translate-y-0.5",
          active && "translate-y-0.5"
        )}
      >
        <div className="h-1.5 w-24 rounded-sm bg-foreground/70" />
        <div className="h-1.5 w-16 rounded-sm bg-muted-foreground/35" />
      </div>
    </div>
  )
}
