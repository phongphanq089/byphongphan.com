import { zodResolver } from "@hookform/resolvers/zod"
import { Link, useNavigate } from "@tanstack/react-router"
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react"
import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"

import { authClient } from "@/shared/lib/client/auth-client"
import { macToast } from "@/shared/ui/animation/macos-toast"

import {
  resetPasswordSchema,
  type ResetPasswordSchemaValues,
} from "../auth.validate"
import { PasswordStrengthIndicator } from "./password-strength-indicator"

const UNDERLINE_INPUT_CLASS =
  "w-full bg-transparent pb-2.5 text-[15px] text-foreground caret-foreground transition-colors outline-none placeholder:text-foreground/30 autofill:[-webkit-text-fill-color:var(--foreground)] autofill:shadow-[inset_0_0_0_1000px_#ffffff] dark:autofill:shadow-[inset_0_0_0_1000px_#111111] [&:-webkit-autofill:focus]:shadow-[inset_0_0_0_1000px_#ffffff] dark:[&:-webkit-autofill:focus]:shadow-[inset_0_0_0_1000px_#111111] [&:-webkit-autofill:hover]:shadow-[inset_0_0_0_1000px_#ffffff] dark:[&:-webkit-autofill:hover]:shadow-[inset_0_0_0_1000px_#111111]"

interface AdminResetPasswordFormProps {
  token?: string
  error?: string
}

export function AdminResetPasswordForm({
  token,
  error,
}: AdminResetPasswordFormProps) {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ResetPasswordSchemaValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  })

  const passwordValue = useWatch({ control, name: "password" })

  if (!token || error) {
    return (
      <div className="flex flex-1 flex-col justify-between gap-8">
        <div className="space-y-3">
          <p className="text-sm text-destructive">
            {error === "INVALID_TOKEN"
              ? "This password reset link is invalid or has expired."
              : "Missing password reset token."}
          </p>
          <p className="text-xs leading-relaxed text-foreground/60">
            Request a new reset link from the sign-in page to continue.
          </p>
        </div>

        <div>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/75 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    )
  }

  const onSubmit = async (values: ResetPasswordSchemaValues) => {
    const ok = await macToast.promise(
      async () => {
        const result = await authClient.resetPassword({
          newPassword: values.password,
          token,
        })

        if (result.error) {
          throw new Error(
            result.error.message || "Unable to reset password. Try again."
          )
        }

        return true
      },
      {
        loading: {
          title: "Updating password...",
          subtitle: "Admin Auth",
          description: "Applying your new administrator password.",
        },
        success: {
          title: "Password updated",
          subtitle: "Security",
          description: "You can now sign in with your new password.",
        },
        error: (err) => ({
          title: "Reset failed",
          subtitle: "Auth Error",
          description:
            err instanceof Error
              ? err.message
              : "Reset link may have expired. Request a new one.",
        }),
      }
    )

    if (ok) {
      await navigate({ to: "/admin/login", replace: true })
    }
  }

  return (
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
          {/* New Password */}
          <div>
            <Controller
              control={control}
              name="password"
              render={({ field, fieldState }) => (
                <div>
                  <label
                    htmlFor="admin-reset-password"
                    className="mb-2 block text-[11px] font-normal tracking-wide text-foreground/50"
                  >
                    New Password
                  </label>
                  <div className="relative flex items-center border-b border-foreground/20 transition-colors focus-within:border-foreground">
                    <input
                      id="admin-reset-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="••••••••••••"
                      aria-invalid={fieldState.invalid || undefined}
                      {...field}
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
          </div>

          {/* Confirm Password */}
          <div>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <div>
                  <label
                    htmlFor="admin-reset-confirm-password"
                    className="mb-2 block text-[11px] font-normal tracking-wide text-foreground/50"
                  >
                    Confirm Password
                  </label>
                  <div className="relative flex items-center border-b border-foreground/20 transition-colors focus-within:border-foreground">
                    <input
                      id="admin-reset-confirm-password"
                      type={showConfirm ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="••••••••••••"
                      aria-invalid={fieldState.invalid || undefined}
                      {...field}
                      className={`${UNDERLINE_INPUT_CLASS} pr-8`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      aria-label={
                        showConfirm ? "Hide password" : "Show password"
                      }
                      className="pb-2.5 text-foreground/40 transition-colors hover:text-foreground"
                    >
                      {showConfirm ? (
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
          </div>
        </div>

        {passwordValue.length > 0 && (
          <div className="pt-2">
            <PasswordStrengthIndicator passwordValue={passwordValue} />
          </div>
        )}
      </div>

      <div className="mt-12 flex items-center justify-between pt-6">
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs text-foreground/55 transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Sign In</span>
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex size-20 cursor-pointer items-center justify-center rounded-full bg-foreground text-[11px] font-medium tracking-widest text-background uppercase shadow-[0_8px_28px_rgba(0,0,0,0.12)] transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 disabled:pointer-events-none disabled:opacity-50 sm:size-24 dark:shadow-[0_0_32px_rgba(255,255,255,0.08)]"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <span className="text-center leading-tight">
              RESET
              <br />
              PASSWORD
            </span>
          )}
        </button>
      </div>
    </form>
  )
}
