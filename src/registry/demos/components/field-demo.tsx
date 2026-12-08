import { Card, CardContent } from "@/registry/ui/card"
import { Checkbox } from "@/registry/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/registry/ui/field"
import { Input } from "@/registry/ui/input"
import { Switch } from "@/registry/ui/switch"

export function FieldDemo() {
  return (
    <div className="w-full max-w-md p-6">
      <Card>
        <CardContent>
          <FieldSet>
            <FieldLegend>Profile</FieldLegend>
            <FieldDescription>
              Public information shown on your registry profile.
            </FieldDescription>

            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="field-name">Display name</FieldLabel>
                <Input id="field-name" defaultValue="Phong Phan" />
                <FieldDescription>Visible to everyone.</FieldDescription>
              </Field>

              <Field data-invalid="true">
                <FieldLabel htmlFor="field-handle">Handle</FieldLabel>
                <Input
                  id="field-handle"
                  defaultValue="phong phan"
                  aria-invalid
                />
                <FieldError>Handle cannot contain spaces.</FieldError>
              </Field>

              <FieldSeparator>Preferences</FieldSeparator>

              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="field-updates">
                    Product updates
                  </FieldLabel>
                  <FieldDescription>
                    Receive emails about new primitives.
                  </FieldDescription>
                </FieldContent>
                <Switch id="field-updates" defaultChecked />
              </Field>

              <Field orientation="horizontal">
                <Checkbox id="field-terms" defaultChecked />
                <FieldLabel htmlFor="field-terms">
                  I agree to the terms of service
                </FieldLabel>
              </Field>
            </FieldGroup>
          </FieldSet>
        </CardContent>
      </Card>
    </div>
  )
}

export default FieldDemo
