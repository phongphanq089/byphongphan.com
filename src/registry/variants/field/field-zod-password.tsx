import { Eye, EyeOff, Lock } from "lucide-react"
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/ui/input-group"

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, "At least 8 characters.")
      .regex(/[A-Z]/, "At least one uppercase letter.")
      .regex(/[0-9]/, "At least one number.")
      .regex(/[^A-Za-z0-9]/, "At least one special character."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .superRefine((data, ctx) => {
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      })
    }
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

export default function FieldZodPassword() {
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirm, setShowConfirm] = React.useState(false)
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [status, setStatus] = React.useState<"idle" | "valid">("idle")

  const clearError = (key: string) => {
    setStatus("idle")
    if (!errors[key]) return
    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    const parsed = passwordSchema.safeParse({
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    })

    if (!parsed.success) {
      setStatus("idle")
      setErrors(groupZodIssues(parsed.error.issues))
      return
    }

    setErrors({})
    setStatus("valid")
  }

  return (
    <div className="w-full max-w-md p-6">
      <Card>
        <CardContent>
          <Form
            noValidate
            errors={errors}
            // onClearErrors={setErrors}
            onSubmit={handleSubmit}
          >
            <FieldSet>
              <FieldLegend>Update Password</FieldLegend>
              <FieldDescription>
                Demonstrates multi-error lists and cross-field matching with
                Zod.
              </FieldDescription>

              <FieldGroup>
                <Field data-invalid={Boolean(errors.password) || undefined}>
                  <FieldLabel htmlFor="zod-password">New password</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <Lock />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="zod-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter a strong password"
                      aria-invalid={Boolean(errors.password) || undefined}
                      onChange={() => clearError("password")}
                    />
                    <InputGroupAddon align="inline-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 rounded-md"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={toErrorList(errors.password)} />
                </Field>

                <Field
                  data-invalid={Boolean(errors.confirmPassword) || undefined}
                >
                  <FieldLabel htmlFor="zod-confirm">
                    Confirm password
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <Lock />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="zod-confirm"
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      placeholder="Repeat your password"
                      aria-invalid={
                        Boolean(errors.confirmPassword) || undefined
                      }
                      onChange={() => clearError("confirmPassword")}
                    />
                    <InputGroupAddon align="inline-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 rounded-md"
                        aria-label={
                          showConfirm ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowConfirm((prev) => !prev)}
                      >
                        {showConfirm ? <EyeOff /> : <Eye />}
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={toErrorList(errors.confirmPassword)} />
                </Field>

                <div className="flex items-center gap-3 pt-1">
                  <Button type="submit">Update password</Button>
                  {status === "valid" && (
                    <span className="text-sm font-medium text-foreground">
                      Password updated.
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
