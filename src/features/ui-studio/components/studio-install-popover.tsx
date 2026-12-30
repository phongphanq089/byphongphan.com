import { TerminalIcon } from "@phosphor-icons/react"
import { play } from "cuelume"
import type React from "react"
import { useState } from "react"

import { Popover, PopoverPopup, PopoverTrigger } from "@/registry/ui/popover"
import { cn } from "@/shared/lib/utils"
import { CodeBlockCommand } from "@/shared/ui/core/code-block"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

import type { StudioItem } from "../model/types"
import { DockActionPill } from "./studio-dock-pill"

interface StudioInstallPopoverProps {
  item: StudioItem
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  open?: boolean
  onOpenChange?: (open: boolean) => void
  anchor?: React.RefObject<HTMLElement | null>
  triggerClassName?: string
  className?: string
}

/**
 * Install command popover matching `StudioPropsCustomizer`'s surface, header,
 * and elevated inner card, triggered by a unified `DockActionPill`.
 */
export function StudioInstallPopover({
  item,
  side = "top",
  align = "center",
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  anchor,
  triggerClassName,
  className,
}: StudioInstallPopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const open = controlledOpen ?? uncontrolledOpen
  const setOpen = controlledOnOpenChange ?? setUncontrolledOpen

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger
              render={
                <DockActionPill
                  icon={<TerminalIcon size={16} aria-hidden="true" />}
                  label="Install"
                  active={open}
                  alwaysShowLabel
                  aria-label={`Install ${item.title}`}
                  onClick={() => play("tap", { emphasis: "subtle" })}
                  className={triggerClassName}
                />
              }
            />
          </TooltipTrigger>
          {!open ? (
            <TooltipContent side="top" className="text-[11px]">
              Install
            </TooltipContent>
          ) : null}
        </Tooltip>

        <PopoverPopup
          side={side}
          align={align}
          sideOffset={12}
          anchor={anchor}
          className="w-[calc(100vw-1.5rem)] max-w-[520px] rounded-2xl border border-border/80 bg-accent p-0 shadow-2xl before:hidden sm:w-[500px] [&_[data-slot=popover-viewport]]:p-0 [&_[data-slot=popover-viewport]]:[--viewport-inline-padding:0px]"
        >
          <div className="flex w-full flex-col px-2 pb-2">
            {/* Top Header Bar (matches StudioPropsCustomizer) */}
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <div className="flex items-center gap-2">
                <TerminalIcon
                  size={15}
                  className="text-pp-primary"
                  aria-hidden="true"
                />
                <h3 className="text-xs font-semibold tracking-tight text-foreground">
                  Install {item.title}
                </h3>
              </div>
            </div>

            {/* Inner Elevated Card */}
            <div className="rounded-xl border border-border/40 bg-background p-2.5">
              <p className="mb-2 text-[11px] text-muted-foreground">
                Run this command to add into your project:
              </p>
              <CodeBlockCommand name={item.slug} />
            </div>
          </div>
        </PopoverPopup>
      </Popover>
    </div>
  )
}
