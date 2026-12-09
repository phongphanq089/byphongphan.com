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
  FieldTitle,
} from "@/registry/ui/field"
import { Form } from "@/registry/ui/form"

const deploymentSchema = z.object({
  tier: z.enum(["hobby", "pro"], {
    message: "Please select a compute tier.",
  }),
  regions: z.array(z.string()).min(1, "Select at least one deployment region."),
})

const TIERS = [
  {
    id: "hobby",
    name: "Hobby",
    price: "$0/mo",
    description: "1 vCPU, 512 MB RAM for personal prototypes.",
    disabled: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$24/mo",
    description: "4 vCPU, 4 GB RAM with zero-downtime deploys.",
    disabled: false,
  },
  {
    id: "dedicated",
    name: "Dedicated",
    price: "Custom",
    description: "Isolated VPC cluster (contact sales to unlock).",
    disabled: true,
  },
] as const

const REGIONS = [
  { id: "sin1", name: "Singapore (sin1)", note: "Low latency for SEA" },
  { id: "hnd1", name: "Tokyo (hnd1)", note: "Northeast Asia edge" },
  { id: "iad1", name: "Washington, D.C. (iad1)", note: "US East primary" },
] as const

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

export default function FieldZodCards() {
  const [tier, setTier] = React.useState<string>("")
  const [regions, setRegions] = React.useState<string[]>([])
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [confirmed, setConfirmed] = React.useState(false)

  const toggleRegion = (id: string, checked: boolean) => {
    setConfirmed(false)
    setRegions((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    )
    setErrors((prev) => {
      const next = { ...prev }
      delete next.regions
      return next
    })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsed = deploymentSchema.safeParse({ tier, regions })
    if (!parsed.success) {
      setConfirmed(false)
      setErrors(groupZodIssues(parsed.error.issues))
      return
    }

    setErrors({})
    setConfirmed(true)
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
            <FieldGroup>
              <FieldSet>
                <FieldLegend variant="label">Compute Tier</FieldLegend>
                <FieldDescription>
                  Selectable card labels with solid focus, checked, and disabled
                  states.
                </FieldDescription>

                <div className="flex flex-col gap-2" data-slot="radio-group">
                  {TIERS.map((item) => {
                    const isSelected = tier === item.id
                    return (
                      <FieldLabel key={item.id} htmlFor={`tier-${item.id}`}>
                        <Field orientation="horizontal">
                          <input
                            id={`tier-${item.id}`}
                            type="radio"
                            name="tier"
                            value={item.id}
                            disabled={item.disabled}
                            checked={isSelected}
                            aria-invalid={Boolean(errors.tier) || undefined}
                            className="mt-0.5 size-4 accent-primary"
                            onChange={() => {
                              setTier(item.id)
                              setConfirmed(false)
                              setErrors((prev) => {
                                const next = { ...prev }
                                delete next.tier
                                return next
                              })
                            }}
                          />
                          <FieldContent>
                            <div className="flex items-center justify-between gap-2">
                              <FieldTitle>{item.name}</FieldTitle>
                              <span className="text-xs font-medium text-muted-foreground">
                                {item.price}
                              </span>
                            </div>
                            <FieldDescription>
                              {item.description}
                            </FieldDescription>
                          </FieldContent>
                        </Field>
                      </FieldLabel>
                    )
                  })}
                </div>
                <FieldError errors={toErrorList(errors.tier)} />
              </FieldSet>

              <FieldSeparator />

              <FieldSet>
                <FieldLegend variant="label">Edge Regions</FieldLegend>
                <FieldDescription>
                  Pick at least one region to replicate static assets.
                </FieldDescription>

                <div className="flex flex-col gap-2" data-slot="checkbox-group">
                  {REGIONS.map((region) => {
                    const checked = regions.includes(region.id)
                    return (
                      <FieldLabel
                        key={region.id}
                        htmlFor={`region-${region.id}`}
                      >
                        <Field orientation="horizontal">
                          <Checkbox
                            id={`region-${region.id}`}
                            checked={checked}
                            aria-invalid={Boolean(errors.regions) || undefined}
                            onCheckedChange={(next) =>
                              toggleRegion(region.id, Boolean(next))
                            }
                          />
                          <FieldContent>
                            <FieldTitle>{region.name}</FieldTitle>
                            <FieldDescription>{region.note}</FieldDescription>
                          </FieldContent>
                        </Field>
                      </FieldLabel>
                    )
                  })}
                </div>
                <FieldError errors={toErrorList(errors.regions)} />
              </FieldSet>

              <div className="flex items-center gap-3">
                <Button type="submit">Deploy project</Button>
                {confirmed && (
                  <span className="text-sm font-medium text-foreground">
                    Ready to deploy ({tier} · {regions.join(", ")})
                  </span>
                )}
              </div>
            </FieldGroup>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
