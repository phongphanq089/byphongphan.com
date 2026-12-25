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
const INSET_SIDES = ["right", "left", "top", "bottom"] as const

export function SheetDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center justify-center gap-6 p-6">
      {/* Edge Sides */}
      <div className="flex flex-col items-center gap-2.5">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Sides
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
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
                      <SheetTitle className="capitalize">
                        {side} Sheet
                      </SheetTitle>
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
                          Username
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
      </div>

      {/* Floating Inset */}
      <div className="flex flex-col items-center gap-2.5">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Floating Inset
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {INSET_SIDES.map((side) => (
            <Sheet key={side}>
              <SheetTrigger
                render={
                  <Button variant="outline" className="capitalize">
                    Inset {side}
                  </Button>
                }
              />
              <SheetContent side={side} inset>
                <SheetHeader>
                  <SheetTitle className="capitalize">
                    Inset {side} Sheet
                  </SheetTitle>
                  <SheetDescription>
                    Floating rounded panel inset from the viewport edges.
                  </SheetDescription>
                </SheetHeader>
                <div className="grid gap-4 px-4">
                  <Field>
                    <FieldLabel htmlFor={`sheet-inset-name-${side}`}>
                      Project Name
                    </FieldLabel>
                    <Input
                      id={`sheet-inset-name-${side}`}
                      defaultValue="byphongphan.com"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`sheet-inset-domain-${side}`}>
                      Domain
                    </FieldLabel>
                    <Input
                      id={`sheet-inset-domain-${side}`}
                      defaultValue="https://byphongphan.com"
                    />
                  </Field>
                </div>
                <SheetFooter className="flex-row justify-end gap-2">
                  <SheetClose
                    render={<Button variant="outline">Cancel</Button>}
                  />
                  <SheetClose render={<Button>Save</Button>} />
                </SheetFooter>
              </SheetContent>
            </Sheet>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SheetDemo
