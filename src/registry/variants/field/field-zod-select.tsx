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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"

const preferencesSchema = z.object({
  role: z.enum(["frontend", "fullstack", "design-engineer"], {
    message: "Please select your primary role.",
  }),
  framework: z.enum(["react", "tanstack", "nextjs"], {
    message: "Please choose a framework.",
  }),
  region: z.string().optional(),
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

export default function FieldZodSelect() {
  const [role, setRole] = React.useState<string>("")
  const [framework, setFramework] = React.useState<string>("")
  const [region, setRegion] = React.useState<string>("ap-southeast-1")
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

    const parsed = preferencesSchema.safeParse({
      role: role || undefined,
      framework: framework || undefined,
      region,
    })

    if (!parsed.success) {
      setSubmitted(false)
      setErrors(groupZodIssues(parsed.error.issues))
      return
    }

    setErrors({})
    setSubmitted(true)
  }

  const handleReset = () => {
    setRole("")
    setFramework("")
    setRegion("ap-southeast-1")
    setErrors({})
    setSubmitted(false)
  }

  return (
    <div className="w-full max-w-md p-6">
      <Card>
        <CardContent>
          <form noValidate onSubmit={handleSubmit}>
            <FieldSet>
              <FieldLegend>Workspace Preferences</FieldLegend>
              <FieldDescription>
                Select controls validated against Zod enum schemas with inline
                error feedback.
              </FieldDescription>

              <FieldGroup>
                <Field data-invalid={Boolean(errors.role) || undefined}>
                  <FieldLabel htmlFor="zod-select-role">
                    Primary role
                  </FieldLabel>
                  <Select
                    value={role}
                    onValueChange={(val) => {
                      setRole(val ?? "")
                      clearFieldError("role")
                    }}
                  >
                    <SelectTrigger
                      id="zod-select-role"
                      className="w-full"
                      aria-invalid={Boolean(errors.role) || undefined}
                    >
                      <SelectValue placeholder="Choose a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectGroupLabel>Engineering</SelectGroupLabel>
                        <SelectItem value="frontend">
                          Frontend Engineer
                        </SelectItem>
                        <SelectItem value="fullstack">
                          Fullstack Engineer
                        </SelectItem>
                        <SelectItem value="design-engineer">
                          Design Engineer
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError errors={toErrorList(errors.role)} />
                </Field>

                <Field data-invalid={Boolean(errors.framework) || undefined}>
                  <FieldLabel htmlFor="zod-select-framework">
                    Framework
                  </FieldLabel>
                  <Select
                    value={framework}
                    onValueChange={(val) => {
                      setFramework(val ?? "")
                      clearFieldError("framework")
                    }}
                  >
                    <SelectTrigger
                      id="zod-select-framework"
                      className="w-full"
                      aria-invalid={Boolean(errors.framework) || undefined}
                    >
                      <SelectValue placeholder="Select a framework" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectGroupLabel>Stack</SelectGroupLabel>
                        <SelectItem value="react">React 19</SelectItem>
                        <SelectItem value="tanstack">TanStack Start</SelectItem>
                        <SelectItem value="nextjs">Next.js 15</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    Determines the CLI template and path aliases.
                  </FieldDescription>
                  <FieldError errors={toErrorList(errors.framework)} />
                </Field>

                <Field>
                  <FieldLabel htmlFor="zod-select-region">
                    Deployment region
                  </FieldLabel>
                  <Select
                    value={region}
                    onValueChange={(val) => {
                      setRegion(val ?? "ap-southeast-1")
                      setSubmitted(false)
                    }}
                  >
                    <SelectTrigger id="zod-select-region" className="w-full">
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ap-southeast-1">
                        Singapore (ap-southeast-1)
                      </SelectItem>
                      <SelectItem value="us-east-1">
                        US East (us-east-1)
                      </SelectItem>
                      <SelectItem value="eu-central-1">
                        Frankfurt (eu-central-1)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <div className="flex items-center justify-between gap-3 pt-1">
                  {submitted ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" />
                      Preferences saved
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Submit without selecting to test validation.
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                    >
                      Reset
                    </Button>
                    <Button type="submit">Save</Button>
                  </div>
                </div>
              </FieldGroup>
            </FieldSet>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
