import * as React from "react"

import { cn } from "@/shared/lib/utils"

export interface PhoneMockupProps extends React.ComponentPropsWithoutRef<"div"> {
  statusTime?: string
  topSlot?: React.ReactNode
  screenClassName?: string
}

export function PhoneMockup({
  statusTime = "09:41",
  topSlot,
  className,
  screenClassName,
  children,
  ...props
}: PhoneMockupProps): React.ReactElement {
  return (
    <div
      className={cn(
        "relative isolate mx-auto flex h-[min(620px,calc(100dvh-10rem))] min-h-[400px] w-full max-w-[336px] flex-col overflow-clip rounded-[42px] border-[5px] border-border bg-background shadow-2xl select-none sm:h-[620px]",
        className
      )}
      data-slot="phone-mockup"
      {...props}
    >
      {/* Status Bar & Dynamic Island */}
      <div className="relative z-30 flex items-center justify-between px-6 pt-3 pb-2">
        <span className="font-mono text-[11px] font-semibold text-foreground/80">
          {statusTime}
        </span>

        <div className="flex h-5 w-24 items-center justify-center rounded-full border border-border/60 bg-foreground/95 px-2.5 text-background">
          {topSlot ?? (
            <span className="size-1.5 rounded-full bg-background/40" />
          )}
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <span>5G</span>
          <span className="inline-flex h-2.5 w-4 items-center rounded-[2px] border border-muted-foreground/60 p-[1.5px]">
            <span className="h-full w-full rounded-[1px] bg-foreground" />
          </span>
        </div>
      </div>

      {/* Screen Viewport */}
      <div
        className={cn(
          "relative flex flex-1 flex-col overflow-hidden",
          screenClassName
        )}
      >
        {children}
      </div>

      {/* Home Indicator */}
      <div className="relative z-30 flex justify-center bg-background pt-1.5 pb-2">
        <div className="h-1 w-28 rounded-full bg-foreground/25" />
      </div>
    </div>
  )
}

export default PhoneMockup
