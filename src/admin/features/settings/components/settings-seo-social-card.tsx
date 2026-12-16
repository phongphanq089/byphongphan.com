import { Plus, Search, Twitter, X } from "lucide-react"
import { type KeyboardEvent, useState } from "react"
import { Controller, useFormContext } from "react-hook-form"

import { AdminContentCard, AdminImageUploadField } from "@/admin"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import { Field, FieldError, FieldLabel } from "@/shared/ui/core/field"
import { Input } from "@/shared/ui/core/input"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/core/select"

import type { SiteSettingsInput } from "../settings.validate"
import type { TwitterCardType } from "../types"

const TWITTER_CARD_OPTIONS: { value: TwitterCardType; label: string }[] = [
  { value: "summary_large_image", label: "Summary Large Image" },
  { value: "summary", label: "Compact Summary" },
]

export function SettingsSeoSocialCard() {
  const { control } = useFormContext<SiteSettingsInput>()
  const [keywordInput, setKeywordInput] = useState("")

  return (
    <AdminContentCard
      title={
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <Search className="size-4 text-muted-foreground" />
          <span>OpenGraph, Twitter &amp; Keywords</span>
        </span>
      }
      description="Social sharing card image, Twitter metadata, and search keywords"
      minHeight="min-h-0"
      padding="default"
      className="flex-none"
    >
      <div className="space-y-5">
        <Controller
          control={control}
          name="ogImage"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <AdminImageUploadField
                id="settings-og-image"
                label="OpenGraph Image"
                value={field.value}
                onChange={field.onChange}
                variant="og"
                accept="image/png,image/jpeg,image/webp"
                mediaFolder="og-icons"
                hint="1200×630px · PNG, JPG or WebP"
              />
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="twitterHandle"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel
                  htmlFor="settings-twitter-handle"
                  className="text-xs"
                >
                  X (Twitter) Handle
                </FieldLabel>
                <div className="relative">
                  <Twitter className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="settings-twitter-handle"
                    {...field}
                    aria-invalid={fieldState.invalid || undefined}
                    placeholder="@PhongPhanq089"
                    className="h-9 pl-8 font-mono text-xs"
                  />
                </div>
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
            name="twitterCard"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel className="text-xs">Twitter Card Format</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    if (val) field.onChange(val as TwitterCardType)
                  }}
                >
                  <SelectTrigger className="h-9 w-full text-xs">
                    <SelectValue>
                      {TWITTER_CARD_OPTIONS.find(
                        (opt) => opt.value === field.value
                      )?.label ?? field.value}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup>
                    {TWITTER_CARD_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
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
        </div>

        {/* Keywords */}
        <Controller
          control={control}
          name="keywords"
          render={({ field }) => {
            const keywords = field.value ?? []

            const handleAddKeyword = () => {
              const trimmed = keywordInput.trim()
              if (!trimmed) return
              if (
                keywords.some(
                  (item) => item.toLowerCase() === trimmed.toLowerCase()
                )
              ) {
                setKeywordInput("")
                return
              }
              field.onChange([...keywords, trimmed])
              setKeywordInput("")
            }

            const handleKeywordKeyDown = (
              e: KeyboardEvent<HTMLInputElement>
            ) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleAddKeyword()
              }
            }

            const handleRemoveKeyword = (keyword: string) => {
              field.onChange(keywords.filter((item) => item !== keyword))
            }

            return (
              <Field>
                <div className="flex items-center justify-between text-xs">
                  <FieldLabel
                    htmlFor="settings-keyword-input"
                    className="text-xs"
                  >
                    SEO Keywords
                  </FieldLabel>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {keywords.length} keywords
                  </span>
                </div>

                <div className="flex w-full items-center overflow-hidden rounded-lg border border-input bg-background shadow-sm transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
                  <Input
                    id="settings-keyword-input"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    placeholder="Add keyword and press Enter..."
                    className="h-9 min-w-0 flex-1 rounded-none border-0 bg-transparent text-xs shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                  />

                  <div className="h-5 w-px bg-border" />

                  <Button
                    type="button"
                    onClick={handleAddKeyword}
                    disabled={!keywordInput.trim()}
                    variant="ghost"
                    size="sm"
                    className="h-full shrink-0 rounded-none border-0 px-3 text-xs font-medium hover:bg-accent"
                  >
                    <Plus className="size-3.5" />
                    Add
                  </Button>
                </div>

                <div className="flex flex-wrap gap-1.5 rounded-lg border border-border/70 bg-muted/20 p-3">
                  {keywords.length === 0 ? (
                    <span className="text-xs text-muted-foreground">
                      No keywords configured.
                    </span>
                  ) : (
                    keywords.map((keyword) => (
                      <Badge
                        key={keyword}
                        variant="secondary"
                        className="gap-1 pr-1.5 pl-2.5 text-xs font-normal"
                      >
                        <span>{keyword}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveKeyword(keyword)}
                          aria-label={`Remove ${keyword}`}
                          className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                        >
                          <X className="size-2.5" />
                        </button>
                      </Badge>
                    ))
                  )}
                </div>
              </Field>
            )
          }}
        />
      </div>
    </AdminContentCard>
  )
}
