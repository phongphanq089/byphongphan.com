import { ArrowRight } from "lucide-react"

export function SlideToUnlockSchematic() {
  return (
    <div className="flex w-full max-w-[205px] items-center justify-center select-none">
      <div className="flex h-10 w-full items-center gap-2.5 rounded-full border border-border bg-muted/50 p-1 pr-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
          <ArrowRight className="size-3.5" />
        </span>
        <span className="text-[11px] font-medium text-muted-foreground">
          Slide to unlock
        </span>
      </div>
    </div>
  )
}

export default SlideToUnlockSchematic
