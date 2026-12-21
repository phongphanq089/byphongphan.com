import { MapPin, User } from "lucide-react"
import { Controller, useFormContext } from "react-hook-form"

import { AdminContentCard, AdminImageUploadField } from "@/admin"
import { Field, FieldError, FieldLabel } from "@/shared/ui/core/field"
import { Input } from "@/shared/ui/core/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/ui/core/input-group"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/core/select"

import type { AdminProfileInput } from "../profile.validate"
import type { ProfileAvailabilityStatus } from "../types"

const STATUS_OPTIONS: {
  value: ProfileAvailabilityStatus
  label: string
  dotClass: string
}[] = [
  {
    value: "available",
    label: "Available for work",
    dotClass: "bg-emerald-500",
  },
  {
    value: "building",
    label: "Building / Upgrading",
    dotClass: "bg-amber-500",
  },
  {
    value: "busy",
    label: "Focused / Busy",
    dotClass: "bg-rose-500",
  },
  {
    value: "offline",
    label: "Offline",
    dotClass: "bg-muted-foreground/50",
  },
]

export function ProfileIdentityCard() {
  const { control } = useFormContext<AdminProfileInput>()

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <User className="size-4 text-muted-foreground" />
          <span>Identity &amp; Contact</span>
        </span>
      }
      description="Public author profile, avatar, location, and availability status"
      minHeight="min-h-0"
      padding="default"
      className="flex-none"
    >
      <div className="space-y-5">
        {/* Avatar File Upload */}
        <Controller
          control={control}
          name="avatarUrl"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <AdminImageUploadField
                id="profile-avatar-upload"
                label="Profile Avatar"
                value={field.value}
                onChange={field.onChange}
                accept="image/png,image/jpeg,image/webp,image/gif"
                mediaFolder="avatars"
                hint="Square 1:1 · PNG, JPG, WebP or GIF"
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

        {/* Name & Handle */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="fullName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="profile-full-name" className="text-xs">
                  Full Name
                </FieldLabel>
                <Input
                  id="profile-full-name"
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
            name="displayName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="profile-display-name" className="text-xs">
                  Display Handle
                </FieldLabel>
                <Input
                  id="profile-display-name"
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="@phongphanq089"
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

        {/* Headline */}
        <Controller
          control={control}
          name="headline"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="profile-headline" className="text-xs">
                Role / Headline
              </FieldLabel>
              <Input
                id="profile-headline"
                {...field}
                aria-invalid={fieldState.invalid || undefined}
                placeholder="Frontend Engineer · Fullstack Capable"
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

        {/* Location & Timezone */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="location"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="profile-location" className="text-xs">
                  Location
                </FieldLabel>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <MapPin className="size-3.5 text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="profile-location"
                    nativeInput
                    {...field}
                    aria-invalid={fieldState.invalid || undefined}
                    placeholder="Viet Nam"
                    className="text-sm"
                  />
                </InputGroup>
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
            name="timezone"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="profile-timezone" className="text-xs">
                  Timezone Label
                </FieldLabel>
                <Input
                  id="profile-timezone"
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="UTC+7"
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

        {/* Email & Phone */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="profile-email" className="text-xs">
                  Email Address
                </FieldLabel>
                <Input
                  id="profile-email"
                  type="email"
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="phongphanq089@gmail.com"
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
            name="phone"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="profile-phone" className="text-xs">
                  Phone Number
                </FieldLabel>
                <Input
                  id="profile-phone"
                  type="tel"
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="+84 xxx xxx xxx"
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

        {/* Status & Badge Label */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="status"
            render={({ field, fieldState }) => {
              const currentStatusOption = STATUS_OPTIONS.find(
                (item) => item.value === field.value
              )

              return (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel className="text-xs">
                    Availability Status
                  </FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) field.onChange(val as ProfileAvailabilityStatus)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full text-xs">
                      <SelectValue>
                        {currentStatusOption ? (
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`size-2 rounded-full ${currentStatusOption.dotClass}`}
                            />
                            <span>{currentStatusOption.label}</span>
                          </span>
                        ) : (
                          "Select status"
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectPopup>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`size-2 rounded-full ${option.dotClass}`}
                            />
                            <span>{option.label}</span>
                          </span>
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
              )
            }}
          />

          <Controller
            control={control}
            name="statusLabel"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="profile-status-label" className="text-xs">
                  Status Badge Text
                </FieldLabel>
                <Input
                  id="profile-status-label"
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="Portfolio upgrade in progress"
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
        </div>
      </div>
    </AdminContentCard>
  )
}
