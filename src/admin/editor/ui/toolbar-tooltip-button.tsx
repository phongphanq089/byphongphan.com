import type { ReactNode } from "react"

import {
  Button,
  ToolbarButton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "."

interface ToolbarTooltipButtonProps {
  tooltip: string
  ariaLabel?: string
  active?: boolean
  disabled?: boolean
  onClick?: () => void
  children: ReactNode
}

export function ToolbarTooltipButton({
  tooltip,
  ariaLabel,
  active = false,
  disabled = false,
  onClick,
  children,
}: ToolbarTooltipButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <ToolbarButton
            render={
              <Button
                type="button"
                variant={active ? "secondary" : "ghost"}
                size="icon-sm"
                disabled={disabled}
                onClick={onClick}
                aria-label={ariaLabel ?? tooltip}
              />
            }
          >
            {children}
          </ToolbarButton>
        }
      />
      <TooltipContent side="bottom">{tooltip}</TooltipContent>
    </Tooltip>
  )
}
