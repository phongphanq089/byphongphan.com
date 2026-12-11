import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "@tanstack/react-router"
import { Check, Eye, EyeOff, Loader2 } from "lucide-react"
import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"

import { AdminTransitionOverlay } from "@/admin/components"
import { getAdminSessionFn } from "@/server/auth"
import { authClient } from "@/shared/lib/auth-client"
import { macToast } from "@/shared/ui"

import { loginSchema, type LoginSchemaValues } from "../auth.validate"
import { PasswordStrengthIndicator } from "./password-strength-indicator"

const UNDERLINE_INPUT_CLASS =
  "w-full bg-transparent pb-2.5 text-[15px] text-foreground caret-foreground transition-colors outline-none placeholder:text-foreground/30 autofill:[-webkit-text-fill-color:var(--foreground)] autofill:shadow-[inset_0_0_0_1000px_#ffffff] dark:autofill:shadow-[inset_0_0_0_1000px_#111111] [&:-webkit-autofill:focus]:shadow-[inset_0_0_0_1000px_#ffffff] dark:[&:-webkit-autofill:focus]:shadow-[inset_0_0_0_1000px_#111111] [&:-webkit-autofill:hover]:shadow-[inset_0_0_0_1000px_#ffffff] dark:[&:-webkit-autofill:hover]:shadow-[inset_0_0_0_1000px_#111111]"

export function AdminLoginForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [showForgotHint, setShowForgotHint] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)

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

  const passwordValue = useWatch({ control, name: "password" })

  const onSubmit = async (values: LoginSchemaValues) => {
    const session = await macToast.promise(
      async () => {
        const result = await authClient.signIn.email({
          email: values.email.trim(),
          password: values.password,
          rememberMe,
        })

        if (result.error) {
          throw new Error(result.error.message || "Invalid email or password.")
        }

        const adminSession = await getAdminSessionFn()
        if (!adminSession) {
          await authClient.signOut()
          throw new Error("This account does not have admin access.")
        }

        return adminSession
      },
      {
        loading: {
          title: "Signing in...",
          subtitle: "Admin Auth",
          description: "Verifying administrator credentials.",
        },
        success: {
          title: "Welcome back",
          subtitle: "Authenticated",
          description: "Redirecting to Admin Workspace...",
        },
        error: (err) => {
          const message =
            err instanceof Error
              ? err.message
              : "Unable to sign in right now. Please try again."
          return {
            title: "Sign in failed",
            subtitle: "Auth Error",
            description: message,
          }
        },
      }
    )

    if (session) {
      setIsRedirecting(true)
      await navigate({ to: "/admin", replace: true })
    }
  }

  return (
    <>
      <AdminTransitionOverlay
        open={isRedirecting}
        title="Redirecting to Admin Workspace"
        description="Preparing your session and dashboard..."
      />

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void handleSubmit(onSubmit)(e)
        }}
        className="flex flex-1 flex-col justify-between"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10">
            {/* Email Column */}
            <div>
              <Controller
                control={control}
                name="email"
                render={({ field, fieldState }) => (
                  <div>
                    <label
                      htmlFor="admin-login-email"
                      className="mb-2 block text-[11px] font-normal tracking-wide text-foreground/50"
                    >
                      Email
                    </label>
                    <input
                      id="admin-login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="admin@byphongphan.com"
                      aria-invalid={fieldState.invalid || undefined}
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      className={`${UNDERLINE_INPUT_CLASS} border-b border-foreground/20 focus:border-foreground`}
                    />
                    {fieldState.error?.message && (
                      <p
                        role="alert"
                        className="mt-1.5 text-[11px] text-destructive"
                      >
                        {fieldState.error.message}
                      </p>
                    )}
                  </div>
                )}
              />

              <button
                type="button"
                role="checkbox"
                aria-checked={rememberMe}
                onClick={() => setRememberMe((prev) => !prev)}
                className="mt-3.5 inline-flex items-center gap-2 text-xs text-foreground/50 transition-colors hover:text-foreground/80"
              >
                <span
                  className={`flex size-4 items-center justify-center rounded-full border transition-colors ${
                    rememberMe
                      ? "border-foreground/70 bg-foreground/10 text-foreground"
                      : "border-foreground/25 bg-transparent text-transparent"
                  }`}
                >
                  <Check className="size-2.5 stroke-[2.5]" />
                </span>
                <span>Remember me</span>
              </button>
            </div>

            {/* Password Column */}
            <div>
              <Controller
                control={control}
                name="password"
                render={({ field, fieldState }) => (
                  <div>
                    <label
                      htmlFor="admin-login-password"
                      className="mb-2 block text-[11px] font-normal tracking-wide text-foreground/50"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center border-b border-foreground/20 transition-colors focus-within:border-foreground">
                      <input
                        id="admin-login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="••••••••••••"
                        aria-invalid={fieldState.invalid || undefined}
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        className={`${UNDERLINE_INPUT_CLASS} pr-8`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="pb-2.5 text-foreground/40 transition-colors hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    {fieldState.error?.message && (
                      <p
                        role="alert"
                        className="mt-1.5 text-[11px] text-destructive"
                      >
                        {fieldState.error.message}
                      </p>
                    )}
                  </div>
                )}
              />

              <div className="mt-3.5">
                <button
                  type="button"
                  onClick={() => setShowForgotHint((prev) => !prev)}
                  className="text-xs text-foreground/50 transition-colors hover:text-foreground/80"
                >
                  Forgot?
                </button>
                {showForgotHint && (
                  <p className="mt-2 text-[11px] leading-relaxed text-foreground/50">
                    Admin credentials are managed via{" "}
                    <code className="text-foreground/75">
                      scripts/seed-admin.ts
                    </code>
                    .
                  </p>
                )}
              </div>
            </div>
          </div>

          {passwordValue.length > 0 && (
            <div className="pt-2">
              <PasswordStrengthIndicator passwordValue={passwordValue} />
            </div>
          )}
        </div>

        {/* Bottom-right Circular Sign In Button */}
        <div className="mt-12 flex justify-end pt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex size-20 cursor-pointer items-center justify-center rounded-full bg-foreground text-[11px] font-medium tracking-widest text-background uppercase shadow-[0_8px_28px_rgba(0,0,0,0.12)] transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 disabled:pointer-events-none disabled:opacity-50 sm:size-24 dark:shadow-[0_0_32px_rgba(255,255,255,0.08)]"
          >
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <span>SIGN IN</span>
            )}
          </button>
        </div>
      </form>
    </>
  )
}
