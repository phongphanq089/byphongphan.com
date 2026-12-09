import { CheckCircle2 } from "lucide-react"
import * as React from "react"
import { z } from "zod"

import { Button } from "@/registry/ui/button"
import { Card, CardContent } from "@/registry/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/ui/field"
import { Form } from "@/registry/ui/form"
import { Input } from "@/registry/ui/input"

const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(40, "Display name must be at most 40 characters."),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters.")
    .regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens."),
  email: z.string().trim().email("Please enter a valid email address."),
  website: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\/.+\..+/.test(val),
      "Website must start with http:// or https://."
    ),
})

type FieldErrors = Record<string, string | string[]>

function groupZodIssues(issues: z.ZodIssue[]): FieldErrors {
  const result: Record<string, string[]> = {}
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "")
    if (!key) continue
    result[key] = [...(result[key] ?? []), issue.message]
  }
  return result
}

function toErrorList(error?: string | string[]) {
  if (!error) return undefined
  return (Array.isArray(error) ? error : [error]).map((message) => ({
    message,
  }))
}

export default function FieldZodBasic() {
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [submitted, setSubmitted] = React.useState(false)

  const clearFieldError = (name: string) => {
    setSubmitted(false)
    if (!errors[name]) return
    setErrors((prev) => {
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    const parsed = profileSchema.safeParse({
      displayName: String(formData.get("displayName") ?? ""),
      username: String(formData.get("username") ?? ""),
      email: String(formData.get("email") ?? ""),
      website: String(formData.get("website") ?? ""),
    })

    if (!parsed.success) {
      setSubmitted(false)
      setErrors(groupZodIssues(parsed.error.issues))
      return
    }

    setErrors({})
    setSubmitted(true)
  }

  return (
    <div className="w-full max-w-md p-6">
      <Card>
        <CardContent>
          <Form noValidate errors={errors} onSubmit={handleSubmit}>
            <FieldSet>
              <FieldLegend>Account Profile</FieldLegend>
              <FieldDescription>
                Validated on submit with Zod schema and per-field error
                clearing.
              </FieldDescription>

              <FieldGroup>
                <Field data-invalid={Boolean(errors.displayName) || undefined}>
                  <FieldLabel htmlFor="zod-name">Display name</FieldLabel>
                  <Input
                    id="zod-name"
                    name="displayName"
                    placeholder="Phong Phan"
                    aria-invalid={Boolean(errors.displayName) || undefined}
                    onChange={() => clearFieldError("displayName")}
                  />
                  <FieldError errors={toErrorList(errors.displayName)} />
                </Field>

                <Field data-invalid={Boolean(errors.username) || undefined}>
                  <FieldLabel htmlFor="zod-username">Username</FieldLabel>
                  <Input
                    id="zod-username"
                    name="username"
                    placeholder="phong-phan"
                    aria-invalid={Boolean(errors.username) || undefined}
                    onChange={() => clearFieldError("username")}
                  />
                  <FieldDescription>
                    Lowercase letters, numbers, and hyphens only.
                  </FieldDescription>
                  <FieldError errors={toErrorList(errors.username)} />
                </Field>

                <Field data-invalid={Boolean(errors.email) || undefined}>
                  <FieldLabel htmlFor="zod-email">Email address</FieldLabel>
                  <Input
                    id="zod-email"
                    name="email"
                    type="email"
                    placeholder="phong@byphongphan.com"
                    aria-invalid={Boolean(errors.email) || undefined}
                    onChange={() => clearFieldError("email")}
                  />
                  <FieldError errors={toErrorList(errors.email)} />
                </Field>

                <Field data-invalid={Boolean(errors.website) || undefined}>
                  <FieldLabel htmlFor="zod-website">
                    Website (optional)
                  </FieldLabel>
                  <Input
                    id="zod-website"
                    name="website"
                    type="url"
                    placeholder="https://byphongphan.com"
                    aria-invalid={Boolean(errors.website) || undefined}
                    onChange={() => clearFieldError("website")}
                  />
                  <FieldError errors={toErrorList(errors.website)} />
                </Field>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <Button type="submit">Save profile</Button>
                  {submitted && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                      <CheckCircle2 className="size-4" />
                      Saved successfully
                    </span>
                  )}
                </div>
              </FieldGroup>
            </FieldSet>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
