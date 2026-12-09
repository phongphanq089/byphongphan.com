"use client"

import * as React from "react"
import { z } from "zod"

import { Button } from "@/registry/ui/button"
import { Card, CardContent } from "@/registry/ui/card"
import { Checkbox } from "@/registry/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/registry/ui/field"
import { Form } from "@/registry/ui/form"
import { Input } from "@/registry/ui/input"
import { Switch } from "@/registry/ui/switch"

const webhookSettingsSchema = z
  .object({
    enableWebhook: z.boolean(),
    webhookUrl: z.string().trim(),
    secretHeader: z.string().trim(),
    acceptAudit: z.boolean().refine((val) => val === true, {
      message: "You must acknowledge webhook delivery logging.",
    }),
  })
  .superRefine((data, ctx) => {
    if (!data.enableWebhook) return

    if (!data.webhookUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["webhookUrl"],
        message: "Webhook endpoint URL is required when enabled.",
      })
    } else if (!/^https:\/\/.+/.test(data.webhookUrl)) {
      ctx.addIssue({
        code: "custom",
        path: ["webhookUrl"],
        message: "Webhook URL must use HTTPS.",
      })
    }

    if (data.secretHeader.length > 0 && data.secretHeader.length < 12) {
      ctx.addIssue({
        code: "custom",
        path: ["secretHeader"],
        message: "Signing secret must be at least 12 characters.",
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

export default function FieldZodConditional() {
  const [enableWebhook, setEnableWebhook] = React.useState(true)
  const [webhookUrl, setWebhookUrl] = React.useState("")
  const [secretHeader, setSecretHeader] = React.useState("")
  const [acceptAudit, setAcceptAudit] = React.useState(false)
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [saved, setSaved] = React.useState(false)

  const clearError = (key: string) => {
    setSaved(false)
    if (!errors[key]) return
    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsed = webhookSettingsSchema.safeParse({
      enableWebhook,
      webhookUrl,
      secretHeader,
      acceptAudit,
    })

    if (!parsed.success) {
      setSaved(false)
      setErrors(groupZodIssues(parsed.error.issues))
      return
    }

    setErrors({})
    setSaved(true)
  }

  return (
    <div className="w-full max-w-md p-6">
      <Card>
        <CardContent>
          <Form
            noValidate
            errors={errors}

            onSubmit={handleSubmit}
          >
            <FieldSet>
              <FieldLegend>Webhook Delivery</FieldLegend>
              <FieldDescription>
                Conditional fields validated only when webhook delivery is
                active.
              </FieldDescription>

              <FieldGroup>
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldLabel htmlFor="cond-enable">
                      Enable webhooks
                    </FieldLabel>
                    <FieldDescription>
                      Send real-time JSON events to your server.
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id="cond-enable"
                    checked={enableWebhook}
                    onCheckedChange={(checked) => {
                      const next = Boolean(checked)
                      setEnableWebhook(next)
                      setSaved(false)
                      if (!next) {
                        setErrors((prev) => {
                          const copy = { ...prev }
                          delete copy.webhookUrl
                          delete copy.secretHeader
                          return copy
                        })
                      }
                    }}
                  />
                </Field>

                <Field
                  data-disabled={!enableWebhook || undefined}
                  data-invalid={Boolean(errors.webhookUrl) || undefined}
                >
                  <FieldLabel htmlFor="cond-url">Endpoint URL</FieldLabel>
                  <Input
                    id="cond-url"
                    name="webhookUrl"
                    type="url"
                    disabled={!enableWebhook}
                    value={webhookUrl}
                    placeholder="https://api.example.com/webhooks"
                    aria-invalid={Boolean(errors.webhookUrl) || undefined}
                    onChange={(e) => {
                      setWebhookUrl(e.target.value)
                      clearError("webhookUrl")
                    }}
                  />
                  <FieldError errors={toErrorList(errors.webhookUrl)} />
                </Field>

                <Field
                  data-disabled={!enableWebhook || undefined}
                  data-invalid={Boolean(errors.secretHeader) || undefined}
                >
                  <FieldLabel htmlFor="cond-secret">
                    Signing secret (optional)
                  </FieldLabel>
                  <Input
                    id="cond-secret"
                    name="secretHeader"
                    disabled={!enableWebhook}
                    value={secretHeader}
                    placeholder="whsec_••••••••••••"
                    aria-invalid={Boolean(errors.secretHeader) || undefined}
                    onChange={(e) => {
                      setSecretHeader(e.target.value)
                      clearError("secretHeader")
                    }}
                  />
                  <FieldDescription>
                    Minimum 12 characters if provided.
                  </FieldDescription>
                  <FieldError errors={toErrorList(errors.secretHeader)} />
                </Field>

                <FieldSeparator>Confirmation</FieldSeparator>

                <Field data-invalid={Boolean(errors.acceptAudit) || undefined}>
                  <Field orientation="horizontal">
                    <Checkbox
                      id="cond-audit"
                      checked={acceptAudit}
                      aria-invalid={Boolean(errors.acceptAudit) || undefined}
                      onCheckedChange={(checked) => {
                        setAcceptAudit(Boolean(checked))
                        clearError("acceptAudit")
                      }}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor="cond-audit">
                        Log delivery payloads for 7 days
                      </FieldLabel>
                      <FieldDescription>
                        Required for automatic retries and failure inspection.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                  <FieldError errors={toErrorList(errors.acceptAudit)} />
                </Field>

                <div className="flex items-center gap-3 pt-1">
                  <Button type="submit">Save configuration</Button>
                  {saved && (
                    <span className="text-sm font-medium text-foreground">
                      Configuration saved.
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
