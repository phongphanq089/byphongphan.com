import { Card, CardContent } from "@/registry/ui/card"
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

export default function FieldLayoutsStates() {
  return (
    <div className="w-full max-w-lg p-6">
      <Card>
        <CardContent>
          <FieldSet>
            <FieldLegend>Layouts &amp; States</FieldLegend>
            <FieldDescription>
              Responsive container queries, solid disabled surfaces, and inline
              errors.
            </FieldDescription>

            <FieldGroup>
              <Field orientation="responsive">
                <FieldContent>
                  <FieldLabel htmlFor="layout-org">Organization</FieldLabel>
                  <FieldDescription>
                    Stacks vertically on narrow containers, switches to
                    horizontal at @md.
                  </FieldDescription>
                </FieldContent>
                <Input
                  id="layout-org"
                  defaultValue="Phong Studio"
                  className="@md/field-group:w-56"
                />
              </Field>

              <Field orientation="responsive" data-disabled="true">
                <FieldContent>
                  <FieldLabel htmlFor="layout-id">Workspace ID</FieldLabel>
                  <FieldDescription>
                    Immutable identifier assigned at creation.
                  </FieldDescription>
                </FieldContent>
                <Input
                  id="layout-id"
                  defaultValue="ws_01j9x7k2m4"
                  disabled
                  className="@md/field-group:w-56"
                />
              </Field>

              <Field orientation="responsive" data-invalid="true">
                <FieldContent>
                  <FieldLabel htmlFor="layout-slug">Custom slug</FieldLabel>
                  <FieldError>
                    Slug is already reserved by another team.
                  </FieldError>
                </FieldContent>
                <Input
                  id="layout-slug"
                  defaultValue="admin"
                  aria-invalid="true"
                  className="@md/field-group:w-56"
                />
              </Field>

              <FieldSeparator>Notifications</FieldSeparator>

              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="layout-digest">Weekly digest</FieldLabel>
                  <FieldDescription>
                    Summary of registry activity every Monday.
                  </FieldDescription>
                </FieldContent>
                <Switch id="layout-digest" defaultChecked />
              </Field>
            </FieldGroup>
          </FieldSet>
        </CardContent>
      </Card>
    </div>
  )
}
