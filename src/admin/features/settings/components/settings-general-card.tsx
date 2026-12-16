import { Globe, SlidersHorizontal } from "lucide-react"
import { Controller, useFormContext, useWatch } from "react-hook-form"

import { AdminContentCard } from "@/admin"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/shared/ui/core/field"
import { Input } from "@/shared/ui/core/input"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/core/select"
import { Textarea } from "@/shared/ui/core/textarea"

import type { SiteSettingsInput } from "../settings.validate"

const LOCALE_OPTIONS = [
  { value: "en_US", label: "English (en_US)" },
  { value: "vi_VN", label: "Vietnamese (vi_VN)" },
]

export function SettingsGeneralCard() {
  const { control } = useFormContext<SiteSettingsInput>()
  const siteTitle = useWatch({ control, name: "siteTitle" }) ?? ""
  const siteDescription = useWatch({ control, name: "siteDescription" }) ?? ""

  const titleLength = siteTitle.length
  const descLength = siteDescription.length

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <span>General Site Metadata</span>
        </span>
      }
      description="Core site name, default document title, meta description, and canonical URL"
      minHeight="min-h-0"
      padding="default"
      className="flex-none"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="siteName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="settings-site-name" className="text-xs">
                  Site Name
                </FieldLabel>
                <Input
                  id="settings-site-name"
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="Phong Phan"
                  className="h-9 text-sm"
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
            name="siteUrl"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="settings-site-url" className="text-xs">
                  Canonical Site URL
                </FieldLabel>
                <div className="relative">
                  <Globe className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="settings-site-url"
                    type="url"
                    {...field}
                    aria-invalid={fieldState.invalid || undefined}
                    placeholder="https://byphongphan.com"
                    className="h-9 pl-8 text-xs"
                  />
                </div>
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

        <Controller
          control={control}
          name="siteTitle"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <div className="flex items-center justify-between text-xs">
                <FieldLabel htmlFor="settings-site-title" className="text-xs">
                  Default Meta Title
                </FieldLabel>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    titleLength > 60
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground"
                  }`}
                >
                  {titleLength}/60
                </span>
              </div>
              <Input
                id="settings-site-title"
                {...field}
                aria-invalid={fieldState.invalid || undefined}
                placeholder="Phong Phan • Frontend Engineer"
                className="h-9 text-sm"
              />
              <FieldDescription className="text-[11px]">
                Recommended 50–60 characters for optimal search engine display.
              </FieldDescription>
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
          name="siteDescription"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <div className="flex items-center justify-between text-xs">
                <FieldLabel
                  htmlFor="settings-site-description"
                  className="text-xs"
                >
                  Default Meta Description
                </FieldLabel>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    descLength > 160
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground"
                  }`}
                >
                  {descLength}/160
                </span>
              </div>
              <Textarea
                id="settings-site-description"
                rows={3}
                {...field}
                aria-invalid={fieldState.invalid || undefined}
                placeholder="Describe your portfolio and engineering focus..."
                className="min-h-20 resize-y text-sm leading-relaxed"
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="locale"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel className="text-xs">Default Locale</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val)
                  }}
                >
                  <SelectTrigger className="h-9 w-full text-xs">
                    <SelectValue>
                      {LOCALE_OPTIONS.find((opt) => opt.value === field.value)
                        ?.label ?? field.value}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup>
                    {LOCALE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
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
            name="themeColor"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="settings-theme-color" className="text-xs">
                  Browser Theme Color
                </FieldLabel>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Pick browser theme color"
                    value={
                      /^#[0-9a-fA-F]{6}$/.test(field.value)
                        ? field.value
                        : "#09090b"
                    }
                    onChange={(e) => field.onChange(e.target.value)}
                    className="h-9 w-11 cursor-pointer rounded-md border border-border bg-background p-1"
                  />
                  <Input
                    id="settings-theme-color"
                    {...field}
                    aria-invalid={fieldState.invalid || undefined}
                    placeholder="#09090b"
                    className="h-9 flex-1 font-mono text-xs"
                  />
                </div>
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
    </AdminContentCard>
  )
}
