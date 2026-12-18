import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"

import { AdminContentCard } from "@/admin"
import {
  changePasswordSchema,
  type ChangePasswordSchemaValues,
  PasswordStrengthIndicator,
} from "@/admin/features/auth"
import { authClient } from "@/shared/lib/client/auth-client"
import { macToast } from "@/shared/ui/animation/macos-toast"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import { Field, FieldError, FieldLabel } from "@/shared/ui/core/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/ui/core/input-group"

export function ProfileSecurityCard() {
  const { data: session } = authClient.useSession()
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true)

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, isValid },
  } = useForm<ChangePasswordSchemaValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onChange",
  })

  const newPasswordValue = useWatch({ control, name: "newPassword" })

  const onSubmit = async (values: ChangePasswordSchemaValues) => {
    const ok = await macToast.promise(
      async () => {
        const result = await authClient.changePassword({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
          revokeOtherSessions,
        })

        if (result.error) {
          throw new Error(
            result.error.message ||
              "Unable to update password. Check your current password."
          )
        }

        return true
      },
      {
        loading: {
          title: "Updating password...",
          subtitle: "Admin Security",
          description: "Applying your new administrator password.",
        },
        success: {
          title: "Password updated",
          subtitle: "Protected",
          description: revokeOtherSessions
            ? "Password changed and other active sessions signed out."
            : "Your administrator password has been updated.",
        },
        error: (err) => ({
          title: "Password update failed",
          subtitle: "Auth Error",
          description:
            err instanceof Error ? err.message : "Could not update password.",
        }),
      }
    )

    if (ok) {
      reset()
    }
  }

  return (
    <AdminContentCard
      className="flex-none"
      minHeight=""
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="size-4 text-muted-foreground" />
          <span>Protect Admin Workspace Sign-In</span>
        </span>
      }
      description="Manage your administrator account credentials and rotate your sign-in password."
      actions={
        session?.user?.email ? (
          <Badge variant="secondary" size="sm" shape="pill">
            {session.user.email}
          </Badge>
        ) : null
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="currentPassword"
            render={({ field, fieldState }) => (
              <Field
                className="sm:col-span-2"
                data-invalid={fieldState.invalid || undefined}
              >
                <FieldLabel htmlFor="admin-security-current-password">
                  Current Password
                </FieldLabel>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <KeyRound className="size-3.5 text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="admin-security-current-password"
                    type={showCurrent ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    {...field}
                  />
                  <InputGroupAddon align="inline-end">
                    <button
                      type="button"
                      onClick={() => setShowCurrent((prev) => !prev)}
                      aria-label={
                        showCurrent
                          ? "Hide current password"
                          : "Show current password"
                      }
                      className="inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showCurrent ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </button>
                  </InputGroupAddon>
                </InputGroup>
                <FieldError>{fieldState.error?.message}</FieldError>
              </Field>
            )}
          />

          <Controller
            control={control}
            name="newPassword"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="admin-security-new-password">
                  New Password
                </FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="admin-security-new-password"
                    type={showNew ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create strong password"
                    {...field}
                  />
                  <InputGroupAddon align="inline-end">
                    <button
                      type="button"
                      onClick={() => setShowNew((prev) => !prev)}
                      aria-label={
                        showNew ? "Hide new password" : "Show new password"
                      }
                      className="inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showNew ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </button>
                  </InputGroupAddon>
                </InputGroup>
                <FieldError>{fieldState.error?.message}</FieldError>
              </Field>
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="admin-security-confirm-password">
                  Confirm New Password
                </FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="admin-security-confirm-password"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repeat new password"
                    {...field}
                  />
                  <InputGroupAddon align="inline-end">
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      aria-label={
                        showConfirm
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showConfirm ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </button>
                  </InputGroupAddon>
                </InputGroup>
                <FieldError>{fieldState.error?.message}</FieldError>
              </Field>
            )}
          />
        </div>

        {newPasswordValue.length > 0 && (
          <PasswordStrengthIndicator passwordValue={newPasswordValue} />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={revokeOtherSessions}
              onChange={(e) => setRevokeOtherSessions(e.target.checked)}
              className="size-3.5 rounded border-border accent-primary"
            />
            <span>Sign out of other devices after password change</span>
          </label>

          <Button
            type="button"
            size="sm"
            disabled={!isValid || isSubmitting}
            onClick={() => void handleSubmit(onSubmit)()}
            className="gap-1.5"
          >
            {isSubmitting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <KeyRound className="size-3.5" />
            )}
            <span>{isSubmitting ? "Updating..." : "Update Password"}</span>
          </Button>
        </div>
      </div>
    </AdminContentCard>
  )
}
