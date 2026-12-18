import { useMutation, useQuery } from "@tanstack/react-query"
import { BellOff, CheckCircle2, Loader2, Mail, Send } from "lucide-react"
import { useState } from "react"
import { useFormContext, useWatch } from "react-hook-form"

import { AdminContentCard } from "@/admin"
import { getEmailConfigStatusFn, sendAdminTestEmailFn } from "@/server/email"
import { authClient } from "@/shared/lib/client/auth-client"
import { macToast } from "@/shared/ui/animation/macos-toast"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import { Field, FieldLabel } from "@/shared/ui/core/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/ui/core/input-group"

import type { AdminProfileInput } from "../profile.validate"

export function ProfileEmailNotificationsCard() {
  const { data: session } = authClient.useSession()
  const { control } = useFormContext<AdminProfileInput>()
  const notificationsEnabled = useWatch({ control, name: "emailNotifications" })
  const [customRecipient, setCustomRecipient] = useState<string | null>(null)
  const recipientEmail = customRecipient ?? session?.user?.email ?? ""

  const statusQuery = useQuery({
    queryKey: ["admin", "email-config-status"],
    queryFn: () => getEmailConfigStatusFn(),
  })

  const sendTestMutation = useMutation({
    mutationFn: (to: string) => sendAdminTestEmailFn({ data: { to } }),
  })

  const handleSendTest = async () => {
    const trimmed = recipientEmail.trim()
    if (!trimmed) return

    await macToast.promise(sendTestMutation.mutateAsync(trimmed), {
      loading: {
        title: "Sending test email...",
        subtitle: "Resend",
        description: `Dispatching test message to ${trimmed}.`,
      },
      success: {
        title: "Test email sent",
        subtitle: "Delivered",
        description: `Check ${trimmed} to confirm inbox delivery.`,
      },
      error: (err) => ({
        title: "Delivery failed",
        subtitle: "Resend Error",
        description:
          err instanceof Error ? err.message : "Unable to send test email.",
      }),
    })
  }

  const isConfigured = statusQuery.data?.configured ?? false
  const fromEmail = statusQuery.data?.fromEmail ?? "onboarding@resend.dev"

  return (
    <AdminContentCard
      className="flex-none"
      minHeight=""
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <Mail className="size-4 text-muted-foreground" />
          <span>Email Notifications</span>
        </span>
      }
      description="Transactional email delivery status via Resend for admin recovery and workspace alerts."
      actions={
        statusQuery.isLoading ? (
          <Badge variant="outline" size="sm" shape="pill">
            Checking...
          </Badge>
        ) : !notificationsEnabled ? (
          <Badge variant="secondary" size="sm" shape="pill">
            <BellOff className="size-3" />
            <span>Notifications Paused</span>
          </Badge>
        ) : isConfigured ? (
          <Badge variant="success" size="sm" shape="pill">
            <CheckCircle2 className="size-3" />
            <span>Resend Connected</span>
          </Badge>
        ) : (
          <Badge variant="warning" size="sm" shape="pill">
            Missing API Key
          </Badge>
        )
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 rounded-lg border border-border/60 bg-muted/20 p-3.5 text-xs sm:grid-cols-2">
          <div>
            <p className="text-[11px] text-muted-foreground">Sender Address</p>
            <p className="mt-0.5 truncate font-mono text-foreground">
              {fromEmail}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Active Triggers</p>
            <p className="mt-0.5 text-foreground">
              Admin password reset &amp; recovery links
            </p>
          </div>
        </div>

        <Field>
          <FieldLabel htmlFor="admin-test-email-recipient">
            Test Recipient Email
          </FieldLabel>
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Mail className="size-3.5 text-muted-foreground" />
            </InputGroupAddon>
            <InputGroupInput
              id="admin-test-email-recipient"
              type="email"
              value={recipientEmail}
              onChange={(e) => setCustomRecipient(e.target.value)}
              placeholder="you@byphongphan.com"
            />
            <InputGroupAddon align="inline-end" className="pr-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={
                  !notificationsEnabled ||
                  !isConfigured ||
                  !recipientEmail.trim() ||
                  sendTestMutation.isPending
                }
                onClick={() => void handleSendTest()}
                className="h-7 gap-1.5 rounded-full px-3 text-xs"
              >
                {sendTestMutation.isPending ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <Send className="size-3" />
                )}
                <span>
                  {sendTestMutation.isPending ? "Sending..." : "Send Test"}
                </span>
              </Button>
            </InputGroupAddon>
          </InputGroup>
          {!notificationsEnabled && (
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Email notifications are paused in the sidebar. Password reset
              emails still remain active.
            </p>
          )}
        </Field>
      </div>
    </AdminContentCard>
  )
}
