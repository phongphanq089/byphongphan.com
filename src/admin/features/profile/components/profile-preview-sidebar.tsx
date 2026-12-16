import { Link } from "@tanstack/react-router"
import {
  Bell,
  Clock,
  ExternalLink,
  Eye,
  Github,
  Globe,
  Linkedin,
  Mail,
  ShieldCheck,
  Twitter,
} from "lucide-react"
import { Controller, useFormContext, useWatch } from "react-hook-form"

import { AdminContentCard } from "@/admin"
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/core/avatar"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import { Separator } from "@/shared/ui/core/separator"
import { Switch } from "@/shared/ui/core/switch"

import type { AdminProfileInput } from "../profile.validate"
import type { ProfileAvailabilityStatus } from "../types"

const STATUS_BADGE_CLASS: Record<ProfileAvailabilityStatus, string> = {
  available:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  building:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  busy: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400",
  offline: "border-border bg-muted text-muted-foreground",
}

const STATUS_DOT_CLASS: Record<ProfileAvailabilityStatus, string> = {
  available: "bg-emerald-500",
  building: "bg-amber-500",
  busy: "bg-rose-500",
  offline: "bg-muted-foreground/60",
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "PP"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function ProfilePreviewSidebar() {
  const { control } = useFormContext<AdminProfileInput>()
  const values = useWatch({ control })

  const status = (values.status ?? "available") as ProfileAvailabilityStatus
  const fullName = values.fullName ?? ""
  const displayName = values.displayName ?? ""
  const headline = values.headline ?? ""
  const location = values.location ?? ""
  const timezone = values.timezone ?? ""
  const email = values.email ?? ""
  const avatarUrl = values.avatarUrl ?? ""
  const statusLabel = values.statusLabel ?? ""
  const showLiveClock = values.showLiveClock ?? true
  const publicProfileVisible = values.publicProfileVisible ?? true
  const socials = values.socials ?? {}

  return (
    <div className="flex flex-col gap-6 xl:sticky xl:top-0 xl:self-start">
      {/* Live Card Preview */}
      <AdminContentCard
        title={
          <span className="inline-flex items-center gap-2 text-sm font-semibold">
            <Eye className="size-4 text-muted-foreground" />
            <span>Live Card Preview</span>
          </span>
        }
        description="Snapshot of your public /profile hero"
        minHeight="min-h-0"
        padding="default"
        className="flex-none"
        actions={
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            asChild
          >
            <Link to="/profile" target="_blank">
              <span>Open</span>
              <ExternalLink className="size-3" />
            </Link>
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3.5">
            <Avatar className="size-14">
              <AvatarImage
                src={avatarUrl}
                alt={fullName}
                className="object-cover"
              />
              <AvatarFallback className="rounded-xl bg-primary/10 text-sm font-bold text-primary">
                {getInitials(fullName)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 space-y-1.5">
              {statusLabel && (
                <div
                  className={`inline-flex max-w-full items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[10px] tracking-wider uppercase ${STATUS_BADGE_CLASS[status]}`}
                >
                  <span
                    className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT_CLASS[status]}`}
                  />
                  <span className="truncate">{statusLabel}</span>
                </div>
              )}

              <div>
                <h3 className="truncate text-base font-bold text-foreground">
                  {fullName || "Unnamed Author"}
                </h3>
                <p className="truncate font-mono text-[11px] text-muted-foreground">
                  {displayName}
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {headline}
          </p>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
            <span>{location || "Viet Nam"}</span>
            {showLiveClock && (
              <>
                <span>·</span>
                <span>{timezone || "UTC+7"}</span>
              </>
            )}
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {socials.github && (
                <a
                  href={socials.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-muted/30 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Github className="size-3.5" />
                </a>
              )}
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-muted/30 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Linkedin className="size-3.5" />
                </a>
              )}
              {socials.twitter && (
                <a
                  href={socials.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X (Twitter)"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-muted/30 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Twitter className="size-3.5" />
                </a>
              )}
              {socials.website && (
                <a
                  href={socials.website}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Personal Website"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-muted/30 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Globe className="size-3.5" />
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  aria-label="Email"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-muted/30 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Mail className="size-3.5" />
                </a>
              )}
            </div>

            <Badge variant="outline" className="text-[10px]">
              {publicProfileVisible ? "Public" : "Hidden"}
            </Badge>
          </div>
        </div>
      </AdminContentCard>

      {/* Preferences & Security */}
      <AdminContentCard
        title={
          <span className="inline-flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-4 text-muted-foreground" />
            <span>Visibility &amp; Preferences</span>
          </span>
        }
        description="Display toggles and workspace security"
        minHeight="min-h-0"
        padding="default"
        className="flex-none"
      >
        <div className="space-y-4">
          <Controller
            control={control}
            name="publicProfileVisible"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-foreground">
                    Public Profile Page
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Show /profile route to visitors
                  </p>
                </div>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Toggle public profile visibility"
                />
              </div>
            )}
          />

          <Separator />

          <Controller
            control={control}
            name="showLiveClock"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-foreground">
                      Live Local Clock
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Display UTC+7 live time on hero
                    </p>
                  </div>
                </div>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Toggle live local clock"
                />
              </div>
            )}
          />

          <Separator />

          <Controller
            control={control}
            name="twoFactorEnabled"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-foreground">
                      Two-Factor Auth
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Protect admin workspace sign-in
                    </p>
                  </div>
                </div>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Toggle two-factor authentication"
                />
              </div>
            )}
          />

          <Separator />

          <Controller
            control={control}
            name="emailNotifications"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2">
                  <Bell className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-foreground">
                      Email Notifications
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Receive contact &amp; activity alerts
                    </p>
                  </div>
                </div>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Toggle email notifications"
                />
              </div>
            )}
          />
        </div>
      </AdminContentCard>
    </div>
  )
}
