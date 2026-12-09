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

const INSET_SIDES = ["right", "left", "top", "bottom"] as const

export function SheetWithInset() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 p-6">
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
              <SheetTitle className="capitalize">Inset {side} Sheet</SheetTitle>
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
              <SheetClose render={<Button variant="outline">Cancel</Button>} />
              <SheetClose render={<Button>Save</Button>} />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}

export default SheetWithInset
