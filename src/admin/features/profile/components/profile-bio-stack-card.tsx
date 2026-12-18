import { FileText, Layers, Plus, Trash2 } from "lucide-react"
import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form"

import { AdminContentCard } from "@/admin"
import { Button } from "@/shared/ui/core/button"
import { Field, FieldError, FieldLabel } from "@/shared/ui/core/field"
import { Input } from "@/shared/ui/core/input"
import { Separator } from "@/shared/ui/core/separator"
import { Textarea } from "@/shared/ui/core/textarea"

import type { AdminProfileInput } from "../profile.validate"

export function ProfileBioStackCard() {
  const { control } = useFormContext<AdminProfileInput>()
  const bio = useWatch({ control, name: "bio" }) ?? ""

  const { fields, append, remove } = useFieldArray({
    control,
    name: "techGroups",
  })

  const handleAddTechGroup = () => {
    append({
      id: `stack-${Date.now()}`,
      label: "Tooling",
      items: "",
    })
  }

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <FileText className="size-4 text-muted-foreground" />
          <span>Biography &amp; Core Stack</span>
        </span>
      }
      description="Short summary, editorial intro paragraphs, and technology stack groups"
      minHeight="min-h-0"
      padding="default"
      className="flex-none"
    >
      <div className="space-y-5">
        <Controller
          control={control}
          name="bio"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <div className="flex items-center justify-between text-xs">
                <FieldLabel htmlFor="profile-short-bio" className="text-xs">
                  Short Tagline
                </FieldLabel>
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {bio.length}/160
                </span>
              </div>
              <Input
                id="profile-short-bio"
                maxLength={160}
                {...field}
                aria-invalid={fieldState.invalid || undefined}
                placeholder="Frontend Engineer · Fullstack Capable · Viet Nam"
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
          name="extendedBio"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <div className="flex items-center justify-between text-xs">
                <FieldLabel htmlFor="profile-extended-bio" className="text-xs">
                  Editorial Intro
                </FieldLabel>
                <span className="text-[11px] text-muted-foreground">
                  Separate paragraphs with a blank line
                </span>
              </div>
              <Textarea
                id="profile-extended-bio"
                rows={6}
                {...field}
                aria-invalid={fieldState.invalid || undefined}
                placeholder="Write your introduction..."
                className="min-h-32 resize-y text-sm leading-relaxed"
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

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <div>
                <h4 className="text-xs font-semibold text-foreground">
                  Core Stack Groups
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Shown under the Core Stack section on your public profile
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={handleAddTechGroup}
            >
              <Plus className="size-3.5" />
              <span>Add Group</span>
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((group, index) => (
              <div
                key={group.id}
                className="flex flex-col gap-2.5 rounded-lg border border-border/70 bg-muted/20 p-3 sm:flex-row sm:items-start"
              >
                <Controller
                  control={control}
                  name={`techGroups.${index}.label`}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid || undefined}
                      className="w-full sm:w-44 sm:shrink-0"
                    >
                      <FieldLabel
                        htmlFor={`stack-label-${group.id}`}
                        className="text-[11px] text-muted-foreground"
                      >
                        Group Label
                      </FieldLabel>
                      <Input
                        id={`stack-label-${group.id}`}
                        {...field}
                        aria-invalid={fieldState.invalid || undefined}
                        placeholder="Frontend Core"
                        className="h-8 bg-background text-xs font-medium"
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
                  name={`techGroups.${index}.items`}
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid || undefined}
                      className="min-w-0 flex-1"
                    >
                      <FieldLabel
                        htmlFor={`stack-items-${group.id}`}
                        className="text-[11px] text-muted-foreground"
                      >
                        Technologies
                      </FieldLabel>
                      <Input
                        id={`stack-items-${group.id}`}
                        {...field}
                        aria-invalid={fieldState.invalid || undefined}
                        placeholder="TypeScript · React · TanStack · Tailwind CSS"
                        className="h-8 bg-background text-xs"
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

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(index)}
                  aria-label={`Remove ${group.label || "tech"} group`}
                  className="mt-5 size-8 shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminContentCard>
  )
}
