import { Gamepad2 } from "lucide-react"

import { cn } from "@/shared/lib/utils"

const BRICK_MATRIX = [
  1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1,
  1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0,
  1, 1, 1, 1, 0, 0, 0, 1,
]

export function NotFound01Schematic() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2 font-mono text-[8px] text-muted-foreground">
        <Gamepad2 className="size-3 text-foreground/70" />
        <span>DAIKANOID • 404 BRICKS</span>
      </div>

      <div className="flex flex-col items-center gap-1">
        {/* Bricks Grid */}
        <div className="grid grid-cols-12 gap-0.5 sm:gap-1">
          {BRICK_MATRIX.map((val, idx) => (
            <div
              key={idx}
              className={cn(
                "size-1.5 rounded-[1px] transition-colors sm:size-2",
                val === 1
                  ? "bg-foreground/85 shadow-xs group-hover:bg-foreground"
                  : "bg-muted/50"
              )}
            />
          ))}
        </div>

        {/* Ball */}
        <div className="my-1 size-1.5 rounded-full bg-foreground shadow-xs" />

        {/* Paddle */}
        <div className="h-1 w-12 rounded-full bg-foreground/80 shadow-xs" />
      </div>
    </div>
  )
}
