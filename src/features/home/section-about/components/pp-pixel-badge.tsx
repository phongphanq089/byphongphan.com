import { Link } from "@tanstack/react-router"

import { PhongPhanSignature } from "@/features/home/components/phong-phan-signature"
import { cn } from "@/shared/lib/utils"
import { PPPixelMark } from "@/shared/ui/icons/pp-pixel-mark"

export interface PPPixelBadgeProps {
  className?: string
  plateNumber?: string
}

/**
 * Architectural Plate 1 Pixel Mark Badge
 *
 * Sits on the 224px left drafting rail on desktop; pairs with the animated
 * `PhongPhanSignature` on mobile (`< lg`) to balance the header row.
 */
export function PPPixelBadge({ className }: PPPixelBadgeProps) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-between gap-4 lg:w-auto",
        className
      )}
    >
      <Link
        to="/"
        className="group relative flex size-20 shrink-0 items-center justify-center border border-border p-2"
      >
        <PPPixelMark
          size={54}
          className="h-auto w-full text-foreground transition-all duration-300 group-hover:scale-105 group-hover:text-pp-secondary group-hover:drop-shadow-[0_0_12px_var(--pp-secondary-glow)]"
          variant="outline"
        />
      </Link>

      <div className="flex min-w-0 flex-1 items-center justify-end lg:hidden">
        <PhongPhanSignature className="w-full max-w-[180px]" />
      </div>
    </div>
  )
}
