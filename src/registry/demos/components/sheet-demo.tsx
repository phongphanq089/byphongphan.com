import { Button } from "@/registry/ui/button"
import { Input } from "@/registry/ui/input"
import { Label } from "@/registry/ui/label"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/ui/sheet"

const SHEET_SIDES = ["top", "right", "bottom", "left"] as const

export function SheetDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-6">
      {SHEET_SIDES.map((side) => (
        <Sheet key={side}>
          <SheetTrigger
            render={
              <Button variant="outline" className="capitalize">
                {side}
              </Button>
            }
          />
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle className="capitalize">{side} Sheet</SheetTitle>
              <SheetDescription>
                Slide-over panel anchored to the {side} edge of the viewport.
              </SheetDescription>
            </SheetHeader>
            <div className="grid gap-3 px-4">
              <div className="grid gap-1.5">
                <Label htmlFor={`sheet-name-${side}`}>Name</Label>
                <Input id={`sheet-name-${side}`} defaultValue="Phong Phan" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`sheet-handle-${side}`}>Handle</Label>
                <Input
                  id={`sheet-handle-${side}`}
                  defaultValue="@byphongphan"
                />
              </div>
            </div>
            <SheetFooter>
              <SheetClose render={<Button variant="outline">Cancel</Button>} />
              <SheetClose render={<Button>Save changes</Button>} />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}

export default SheetDemo
