"use client"

import { Globe, Send } from "lucide-react"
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
  InputGroupText,
  InputGroupTextarea,
} from "@/registry/ui/input-group"

const MAX_NOTE_LENGTH = 240

const feedbackSchema = z.object({
  subdomain: z
    .string()
    .trim()
    .min(3, "Subdomain must be at least 3 characters.")
    .max(32, "Subdomain must be at most 32 characters.")
    .regex(
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
      "Use lowercase letters, numbers, and interior hyphens only."
    ),
  note: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters.")
    .max(
      MAX_NOTE_LENGTH,
      `Feedback cannot exceed ${MAX_NOTE_LENGTH} characters.`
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

export default function FieldZodInputGroup() {
  const [subdomain, setSubdomain] = React.useState("")
  const [note, setNote] = React.useState("")
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [sent, setSent] = React.useState(false)

  const clearError = (key: string) => {
    setSent(false)
    if (!errors[key]) return
    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsed = feedbackSchema.safeParse({ subdomain, note })
    if (!parsed.success) {
      setSent(false)
      setErrors(groupZodIssues(parsed.error.issues))
      return
    }

    setErrors({})
    setSent(true)
  }

  const isOverLimit = note.length > MAX_NOTE_LENGTH

  return (
    <div className="w-full max-w-md p-6">
      <Card>
        <CardContent>
          <Form noValidate errors={errors} onSubmit={handleSubmit}>
            <FieldSet>
              <FieldLegend>Project Feedback</FieldLegend>
              <FieldDescription>
                Pairs InputGroup addons and a live character counter with Zod.
              </FieldDescription>

              <FieldGroup>
                <Field data-invalid={Boolean(errors.subdomain) || undefined}>
                  <FieldLabel htmlFor="ig-subdomain">Project domain</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <InputGroupText>
                        <Globe />
                        https://
                      </InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="ig-subdomain"
                      name="subdomain"
                      value={subdomain}
                      placeholder="byphongphan"
                      aria-invalid={Boolean(errors.subdomain) || undefined}
                      onChange={(e) => {
                        setSubdomain(e.target.value)
                        clearError("subdomain")
                      }}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>.app</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={toErrorList(errors.subdomain)} />
                </Field>

                <Field
                  data-invalid={
                    Boolean(errors.note) || isOverLimit || undefined
                  }
                >
                  <FieldLabel htmlFor="ig-note">Release notes</FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      id="ig-note"
                      name="note"
                      value={note}
                      placeholder="Write a note or feedback..."
                      aria-invalid={
                        Boolean(errors.note) || isOverLimit || undefined
                      }
                      onChange={(e) => {
                        setNote(e.target.value)
                        clearError("note")
                      }}
                    />
                    <InputGroupAddon
                      align="block-end"
                      className="justify-between border-t"
                    >
                      <span
                        className={
                          isOverLimit
                            ? "text-xs font-medium text-destructive tabular-nums"
                            : "text-xs text-muted-foreground tabular-nums"
                        }
                      >
                        {note.length}/{MAX_NOTE_LENGTH}
                      </span>
                      <Button
                        type="submit"
                        size="sm"
                        className="h-7 gap-1.5 px-2.5"
                      >
                        <Send className="size-3.5" />
                        Send
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={toErrorList(errors.note)} />
                </Field>

                {sent && (
                  <p className="text-sm font-medium text-foreground">
                    Submitted for https://{subdomain}.app
                  </p>
                )}
              </FieldGroup>
            </FieldSet>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
