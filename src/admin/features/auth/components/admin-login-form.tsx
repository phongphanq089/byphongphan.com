import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "@tanstack/react-router"
import { Eye, EyeOff, Loader2, LockKeyhole, LogIn, Mail } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"

import { getAdminSessionFn } from "@/server/auth"
import { authClient } from "@/shared/lib/auth-client"
import {
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
  Form,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/ui"

import { loginSchema, type LoginSchemaValues } from "../auth.validate"
import { PasswordStrengthIndicator } from "./password-strength-indicator"

export function AdminLoginForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginSchemaValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  })

  const onSubmit = async (values: LoginSchemaValues) => {
    setServerError(null)

    try {
      const result = await authClient.signIn.email({
        email: values.email.trim(),
        password: values.password,
      })

      if (result.error) {
        setServerError(result.error.message || "Invalid email or password.")
        return
      }

      const session = await getAdminSessionFn()
      if (!session) {
        await authClient.signOut()
        setServerError("This account does not have admin access.")
        return
      }

      await navigate({ to: "/admin" })
    } catch {
      setServerError("Unable to sign in right now. Please try again.")
    }
  }

  return (
    <Form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void handleSubmit(onSubmit)(e)
      }}
      className="space-y-4"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {serverError}
        </div>
      )}

      <FieldSet>
        <FieldGroup>
          <Controller
            control={control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="admin-login-email">Email</FieldLabel>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <Mail className="size-3.5 text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="admin-login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="admin@byphongphan.com"
                    nativeInput
                    aria-invalid={fieldState.invalid || undefined}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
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
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="admin-login-password">Password</FieldLabel>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <LockKeyhole className="size-3.5 text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="admin-login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    nativeInput
                    aria-invalid={fieldState.invalid || undefined}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  />
                  <InputGroupAddon align="inline-end">
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </button>
                  </InputGroupAddon>
                </InputGroup>
                <FieldError
                  errors={
                    fieldState.error?.message
                      ? [{ message: fieldState.error.message }]
                      : []
                  }
                />
                {field.value.length > 0 && (
                  <PasswordStrengthIndicator passwordValue={field.value} />
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </FieldSet>

      <Button
        type="button"
        disabled={isSubmitting}
        onClick={() => void handleSubmit(onSubmit)()}
        className="h-9 w-full gap-1.5 text-xs"
      >
        {isSubmitting ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <LogIn className="size-3.5" />
        )}
        <span>{isSubmitting ? "Signing in..." : "Sign In"}</span>
      </Button>
    </Form>
  )
}
