import { Button } from "@/registry/ui/button"
import { Field, FieldLabel } from "@/registry/ui/field"
import { Input } from "@/registry/ui/input"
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

export function SheetSides() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 p-6">
      {SHEET_SIDES.map((side) => {
        const isVertical = side === "top" || side === "bottom"
        return (
          <Sheet key={side}>
            <SheetTrigger
              render={
                <Button variant="outline" className="capitalize">
                  {side}
                </Button>
              }
            />
            <SheetContent side={side}>
              <div
                className={
                  isVertical
                    ? "mx-auto flex w-full max-w-xl flex-col gap-4"
                    : "flex flex-1 flex-col gap-4"
                }
              >
                <SheetHeader>
                  <SheetTitle className="capitalize">{side} Sheet</SheetTitle>
                  <SheetDescription>
                    Slide-over panel anchored to the {side} edge of the
                    viewport.
                  </SheetDescription>
                </SheetHeader>
                <div className="grid gap-4 px-4">
                  <Field>
                    <FieldLabel htmlFor={`sheet-side-name-${side}`}>
                      Name
                    </FieldLabel>
                    <Input
                      id={`sheet-side-name-${side}`}
                      defaultValue="Phong Phan"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`sheet-side-handle-${side}`}>
                      Handle
                    </FieldLabel>
                    <Input
                      id={`sheet-side-handle-${side}`}
                      defaultValue="@byphongphan"
                    />
                  </Field>
                </div>
                <SheetFooter className="flex-row justify-end gap-2">
                  <SheetClose
                    render={<Button variant="outline">Cancel</Button>}
                  />
                  <SheetClose render={<Button>Save changes</Button>} />
                </SheetFooter>
              </div>
            </SheetContent>
          </Sheet>
        )
      })}
    </div>
  )
}

export default SheetSides
