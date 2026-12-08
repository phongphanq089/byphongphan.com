import { Button } from "@/registry/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/ui/tooltip"

const TOOLTIP_SIDES = ["top", "right", "bottom", "left"] as const

export function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center justify-center gap-3 p-6">
        {TOOLTIP_SIDES.map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger asChild>
              <Button variant="outline" className="capitalize">
                {side}
              </Button>
            </TooltipTrigger>
            <TooltipContent side={side}>
              Tooltip positioned on {side}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

export default TooltipDemo
