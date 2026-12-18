import { Github, Globe, Link2, Linkedin, Twitter } from "lucide-react"
import { Controller, useFormContext } from "react-hook-form"

import { AdminContentCard } from "@/admin"
import { Field, FieldError, FieldLabel } from "@/shared/ui/core/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/ui/core/input-group"

import type { AdminProfileInput } from "../profile.validate"

export function ProfileSocialLinksCard() {
  const { control } = useFormContext<AdminProfileInput>()

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <Link2 className="size-4 text-muted-foreground" />
          <span>Social &amp; Developer Links</span>
        </span>
      }
      description="External links rendered in the profile social dock and footer"
      minHeight="min-h-0"
      padding="default"
      className="flex-none"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="githubUsername"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="profile-github-username" className="text-xs">
                GitHub Username
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Github className="size-3.5 text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="profile-github-username"
                  nativeInput
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="phongphanq089"
                  className="font-mono text-xs"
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
          name="socials.github"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="profile-github-url" className="text-xs">
                GitHub URL
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Github className="size-3.5 text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="profile-github-url"
                  type="url"
                  nativeInput
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="https://github.com/phongphanq089"
                  className="text-xs"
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
          name="socials.linkedin"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="profile-linkedin-url" className="text-xs">
                LinkedIn URL
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Linkedin className="size-3.5 text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="profile-linkedin-url"
                  type="url"
                  nativeInput
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="https://www.linkedin.com/in/..."
                  className="text-xs"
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
          name="socials.twitter"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="profile-twitter-url" className="text-xs">
                X (Twitter) URL
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Twitter className="size-3.5 text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="profile-twitter-url"
                  type="url"
                  nativeInput
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="https://x.com/PhongPhanq089"
                  className="text-xs"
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
          name="socials.website"
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid || undefined}
              className="sm:col-span-2"
            >
              <FieldLabel htmlFor="profile-website-url" className="text-xs">
                Personal Website
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Globe className="size-3.5 text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="profile-website-url"
                  type="url"
                  nativeInput
                  {...field}
                  aria-invalid={fieldState.invalid || undefined}
                  placeholder="https://byphongphan.com"
                  className="text-xs"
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
      </div>
    </AdminContentCard>
  )
}
