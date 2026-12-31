import { cn } from "@/shared/lib/utils"

export interface CategoryMockupSchematicProps {
  active?: boolean
  className?: string
}

export function CategoryMockupSchematic({
  active,
  className,
}: CategoryMockupSchematicProps) {
  return (
    <div
      className={cn(
        "relative flex h-24 w-full max-w-[215px] items-end justify-center py-2 select-none",
        className
      )}
    >
      {/* Browser frame */}
      <div className="flex h-[74px] w-[132px] flex-col overflow-hidden rounded-md border border-border bg-card shadow-xs">
        <div className="flex h-3 items-center gap-1 border-b border-border bg-muted/50 px-1.5">
          <span className="size-1 rounded-full bg-muted-foreground/40" />
          <span className="size-1 rounded-full bg-muted-foreground/40" />
          <span className="size-1 rounded-full bg-muted-foreground/40" />
          <div className="mx-auto h-1 w-10 rounded-xs bg-muted-foreground/20" />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-2">
          <div className="h-1.5 w-12 rounded-xs bg-foreground/75" />
          <div className="h-1 w-16 rounded-xs bg-muted" />
          <div className="mt-auto grid grid-cols-2 gap-1">
            <div className="h-5 rounded-xs border border-border bg-muted/40" />
            <div className="h-5 rounded-xs border border-border bg-muted/40" />
          </div>
        </div>
      </div>

      {/* Tablet frame */}
      <div
        className={cn(
          "-ml-9 flex h-[60px] w-[44px] flex-col overflow-hidden rounded-md border-2 border-foreground/70 bg-card p-1 shadow-sm transition-transform duration-300",
          "group-hover:-translate-y-0.5",
          active && "-translate-y-0.5"
        )}
      >
        <div className="mx-auto mb-1 h-0.5 w-2 rounded-full bg-muted-foreground/50" />
        <div className="flex flex-1 flex-col gap-1 rounded-[3px] bg-muted/40 p-1">
          <div className="h-1.5 w-5 rounded-xs bg-foreground/70" />
          <div className="h-1 w-full rounded-xs bg-muted" />
          <div className="mt-auto h-3 rounded-xs bg-muted/70" />
        </div>
      </div>

      {/* Mobile frame */}
      <div
        className={cn(
          "-ml-3.5 flex h-[48px] w-[26px] flex-col overflow-hidden rounded-[6px] border-2 border-foreground bg-background p-0.5 shadow-md transition-transform duration-300",
          "group-hover:-translate-y-1",
          active && "-translate-y-1"
        )}
      >
        <div className="mx-auto mt-0.5 mb-1 h-0.5 w-3 rounded-full bg-foreground" />
        <div className="flex flex-1 flex-col gap-0.5 px-0.5">
          <div className="h-1 w-3 rounded-xs bg-foreground/80" />
          <div className="h-0.5 w-full rounded-xs bg-muted" />
          <div className="mt-auto mb-0.5 h-2.5 rounded-xs bg-muted/70" />
        </div>
      </div>
    </div>
  )
}
