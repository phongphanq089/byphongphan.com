import { Bell, SlidersHorizontal } from "lucide-react"

import { Button } from "@/registry/ui/button"
import { Input } from "@/registry/ui/input"
import { Label } from "@/registry/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/ui/popover"

export function PopoverDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-6">
      <Popover>
        <PopoverTrigger
          render={
            <Button variant="outline">
              <SlidersHorizontal className="size-3.5" />
              Dimensions
            </Button>
          }
        />
        <PopoverContent className="w-72 p-4">
          <div className="grid gap-3">
            <div className="space-y-1">
              <PopoverTitle className="text-sm font-medium">
                Dimensions
              </PopoverTitle>
              <PopoverDescription className="text-xs">
                Set the dimensions for the layer.
              </PopoverDescription>
            </div>
            <div className="grid gap-2">
              <div className="grid grid-cols-3 items-center gap-3">
                <Label htmlFor="popover-width">Width</Label>
                <Input
                  id="popover-width"
                  defaultValue="100%"
                  className="col-span-2 h-8"
                />
              </div>
              <div className="grid grid-cols-3 items-center gap-3">
                <Label htmlFor="popover-height">Height</Label>
                <Input
                  id="popover-height"
                  defaultValue="25px"
                  className="col-span-2 h-8"
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger
          render={
            <Button variant="outline">
              <Bell className="size-3.5" />
              Notifications
            </Button>
          }
        />
        <PopoverContent tooltipStyle side="top" className="px-3 py-2">
          <p className="text-xs text-muted-foreground">
            You&apos;re all caught up — no unread notifications.
          </p>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default PopoverDemo
