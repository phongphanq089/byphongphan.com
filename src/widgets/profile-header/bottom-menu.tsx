import { EqualsIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"
import { Link, useRouterState } from "@tanstack/react-router"

import { MAIN_NAV_ITEMS } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/shared/ui/core/dropdown-menu"
import { openCommandMenu } from "@/widgets/command-menu"

const BottomMenu = () => {
  const currentPath = useRouterState({ select: (s) => s.location.pathname })

  return (
    <nav
      aria-label="Mobile quick actions"
      className="inline-flex h-10 items-center rounded-lg border border-border bg-popover/95 text-popover-foreground shadow-lg backdrop-blur-md @[540px]:hidden"
    >
      <button
        type="button"
        onClick={() => openCommandMenu()}
        aria-label="Search"
        className="inline-flex h-full cursor-pointer items-center gap-2 rounded-l-xl px-3.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MagnifyingGlassIcon className="size-4 shrink-0" />
        <span className="whitespace-nowrap">Search...</span>
      </button>

      <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              aria-label="Navigation menu"
              className="inline-flex h-full cursor-pointer items-center justify-center rounded-r-xl px-3 text-foreground/85 transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <EqualsIcon className="size-4 shrink-0" weight="bold" />
            </button>
          }
        />
        <DropdownMenuContent
          align="end"
          side="top"
          sideOffset={12}
          className="min-w-48"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>Navigation</DropdownMenuLabel>
            {MAIN_NAV_ITEMS.map((item) => {
              const isActive =
                item.link === "/"
                  ? currentPath === "/"
                  : currentPath.startsWith(item.link)
              return (
                <DropdownMenuItem
                  key={item.link}
                  render={<Link to={item.link} />}
                  className={cn("h-9 text-sm", isActive && "font-semibold")}
                >
                  {item.title}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}

export default BottomMenu
