import { Card, CardContent } from "@/registry/ui/card"
import { Input } from "@/registry/ui/input"
import { Label } from "@/registry/ui/label"

export function InputDemo() {
  return (
    <div className="w-full max-w-sm p-6">
      <Card>
        <CardContent className="flex flex-col gap-5">
          <div className="grid gap-1.5">
            <Label htmlFor="input-default">Email</Label>
            <Input
              id="input-default"
              type="email"
              placeholder="phong@byphongphan.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="input-sm">Small</Label>
              <Input id="input-sm" size="sm" placeholder="Small (sm)" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="input-lg">Large</Label>
              <Input id="input-lg" size="lg" placeholder="Large (lg)" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="input-invalid">Invalid</Label>
              <Input
                id="input-invalid"
                aria-invalid="true"
                defaultValue="invalid-email"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="input-disabled">Disabled</Label>
              <Input id="input-disabled" disabled placeholder="Disabled" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InputDemo
