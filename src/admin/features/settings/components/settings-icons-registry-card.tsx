import { Code2, Package } from "lucide-react"
import { Controller, useFormContext } from "react-hook-form"

import { AdminContentCard, AdminImageUploadField } from "@/admin"
import { Field, FieldError, FieldLabel } from "@/shared/ui/core/field"
import { Input } from "@/shared/ui/core/input"
import { Separator } from "@/shared/ui/core/separator"

import type { SiteSettingsInput } from "../settings.validate"

export function SettingsIconsRegistryCard() {
  const { control } = useFormContext<SiteSettingsInput>()

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <Package className="size-4 text-muted-foreground" />
          <span>Favicons &amp; Registry Configuration</span>
        </span>
      }
      description="Browser icon paths and @byphongphan component registry endpoints"
      minHeight="min-h-0"
      padding="default"
      className="flex-none"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="favicon"
            render={({ field }) => (
              <AdminImageUploadField
                id="settings-favicon-ico"
                label="Favicon (.ico)"
                value={field.value}
                onChange={field.onChange}
                accept=".ico,image/x-icon,image/png"
                mediaFolder="og-icons"
                hint="32×32px ICO/PNG"
              />
            )}
          />

          <Controller
            control={control}
            name="appleTouchIcon"
            render={({ field }) => (
              <AdminImageUploadField
                id="settings-apple-icon"
                label="Apple Touch Icon"
                value={field.value}
                onChange={field.onChange}
                accept="image/png"
                mediaFolder="og-icons"
                hint="180×180px PNG"
              />
            )}
          />

          <Controller
            control={control}
            name="faviconSvg"
            render={({ field }) => (
              <AdminImageUploadField
                id="settings-favicon-svg"
                label="Light Mode SVG Icon"
                value={field.value}
                onChange={field.onChange}
                accept=".svg,image/svg+xml"
                mediaFolder="og-icons"
                hint="SVG vector"
              />
            )}
          />

          <Controller
            control={control}
            name="faviconDarkSvg"
            render={({ field }) => (
              <AdminImageUploadField
                id="settings-favicon-dark-svg"
                label="Dark Mode SVG Icon"
                value={field.value}
                onChange={field.onChange}
                accept=".svg,image/svg+xml"
                previewTheme="dark"
                mediaFolder="og-icons"
                hint="SVG vector (dark bg)"
              />
            )}
          />
        </div>

        <Separator />

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Code2 className="size-4 text-muted-foreground" />
            <div>
              <h4 className="text-xs font-semibold text-foreground">
                UI Registry &amp; Source Repository
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Used by shadcn CLI / MCP documentation and footer source links
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="registryNamespace"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel
                    htmlFor="settings-registry-namespace"
                    className="text-xs"
                  >
                    Registry Namespace
                  </FieldLabel>
                  <Input
                    id="settings-registry-namespace"
                    {...field}
                    aria-invalid={fieldState.invalid || undefined}
                    placeholder="@byphongphan"
                    className="h-9 font-mono text-xs"
                  />
                  <FieldError
                    errors={
                      fieldState.error?.message
                        ? [{ message: fieldState.error.message }]
                        : []
                    }
                  />
                </Field>
              )}
            />

            <Controller
              control={control}
              name="repoUrl"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor="settings-repo-url" className="text-xs">
                    GitHub Repository URL
                  </FieldLabel>
                  <Input
                    id="settings-repo-url"
                    type="url"
                    {...field}
                    aria-invalid={fieldState.invalid || undefined}
                    placeholder="https://github.com/phongphanq089/byphongphan.com"
                    className="h-9 text-xs"
                  />
                  <FieldError
                    errors={
                      fieldState.error?.message
                        ? [{ message: fieldState.error.message }]
                        : []
                    }
                  />
                </Field>
              )}
            />

            <Controller
              control={control}
              name="registryUrlTemplate"
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid || undefined}
                  className="sm:col-span-2"
                >
                  <FieldLabel
                    htmlFor="settings-registry-url"
                    className="text-xs"
                  >
                    Registry URL Template
                  </FieldLabel>
                  <Input
                    id="settings-registry-url"
                    {...field}
                    aria-invalid={fieldState.invalid || undefined}
                    placeholder="https://byphongphan.com/r/{name}.json"
                    className="h-9 font-mono text-xs"
                  />
                  <FieldError
                    errors={
                      fieldState.error?.message
                        ? [{ message: fieldState.error.message }]
                        : []
                    }
                  />
                </Field>
              )}
            />
          </div>
        </div>
      </div>
    </AdminContentCard>
  )
}
