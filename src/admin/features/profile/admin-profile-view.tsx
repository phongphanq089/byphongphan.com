import { zodResolver } from "@hookform/resolvers/zod"
import { Link } from "@tanstack/react-router"
import {
  Check,
  ExternalLink,
  Layers,
  Link2,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { useMemo, useState } from "react"
import { FormProvider, useForm } from "react-hook-form"

import {
  AdminEmptyState,
  AdminErrorState,
  AdminPageHeader,
  AdminUnsavedBar,
  useAdminConfirm,
} from "@/admin"
import { macToast } from "@/shared/ui/animation/macos-toast"
import { Badge } from "@/shared/ui/core/badge"
import { Button } from "@/shared/ui/core/button"
import { type UnboxingChipItem } from "@/shared/ui/system/unboxing-bucket"

import { ProfileBioStackCard } from "./components/profile-bio-stack-card"
import { ProfileEmailNotificationsCard } from "./components/profile-email-notifications-card"
import { ProfileIdentityCard } from "./components/profile-identity-card"
import { ProfileLoadingSkeleton } from "./components/profile-loading-skeleton"
import { ProfilePreviewSidebar } from "./components/profile-preview-sidebar"
import { ProfileSecurityCard } from "./components/profile-security-card"
import { ProfileSocialLinksCard } from "./components/profile-social-links-card"
import { INITIAL_ADMIN_PROFILE } from "./mock-data"
import { type AdminProfileInput, adminProfileSchema } from "./profile.validate"
import type { AdminProfileData } from "./types"
import {
  useAdminProfileQuery,
  useUpdateAdminProfileMutation,
} from "./use-admin-profile"

const PROFILE_EMPTY_CHIPS: UnboxingChipItem[] = [
  {
    id: "identity",
    title: "Identity & Avatar",
    description: "Name, headline & location",
    icon: UserRound,
  },
  {
    id: "stack",
    title: "Core Tech Stack",
    description: "Grouped skills & bio",
    icon: Layers,
  },
  {
    id: "socials",
    title: "Developer Links",
    description: "GitHub, LinkedIn, X & website",
    icon: Link2,
  },
  {
    id: "visibility",
    title: "Availability Status",
    description: "Live badge & public visibility",
    icon: ShieldCheck,
  },
]

const EMPTY_ADMIN_PROFILE: AdminProfileInput = {
  fullName: "",
  displayName: "",
  headline: "",
  bio: "",
  extendedBio: "",
  location: "",
  timezone: "UTC+7",
  email: "",
  phone: "",
  avatarUrl: "",
  githubUsername: "",
  status: "available",
  statusLabel: "",
  showLiveClock: true,
  publicProfileVisible: true,
  twoFactorEnabled: false,
  emailNotifications: true,
  socials: {
    github: "",
    linkedin: "",
    twitter: "",
    website: "",
  },
  techGroups: [],
}

function toAdminProfileInput(
  data: AdminProfileData | AdminProfileInput
): AdminProfileInput {
  return {
    fullName: data.fullName,
    displayName: data.displayName,
    headline: data.headline,
    bio: data.bio,
    extendedBio: data.extendedBio,
    location: data.location,
    timezone: data.timezone,
    email: data.email,
    phone: data.phone,
    avatarUrl: data.avatarUrl,
    githubUsername: data.githubUsername,
    status: data.status,
    statusLabel: data.statusLabel,
    showLiveClock: data.showLiveClock,
    publicProfileVisible: data.publicProfileVisible,
    twoFactorEnabled: data.twoFactorEnabled,
    emailNotifications: data.emailNotifications,
    socials: { ...data.socials },
    techGroups: data.techGroups.map((group) => ({ ...group })),
  }
}

export function AdminProfileView() {
  const {
    data: savedProfile,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useAdminProfileQuery()

  const [starterDraft, setStarterDraft] = useState<AdminProfileInput | null>(
    null
  )

  const formInitialValues = useMemo(() => {
    if (savedProfile) return toAdminProfileInput(savedProfile)
    return starterDraft
  }, [savedProfile, starterDraft])

  if (isPending) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <AdminPageHeader
          title="Author Profile"
          description="Manage your public portfolio bio, availability status, core stack, and social links."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Profile" },
          ]}
        />
        <ProfileLoadingSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <AdminPageHeader
          title="Author Profile"
          description="Manage your public portfolio bio, availability status, core stack, and social links."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Profile" },
          ]}
        />
        <AdminErrorState
          title="Failed to load author profile"
          error={error}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  if (!formInitialValues) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <AdminPageHeader
          title="Author Profile"
          description="Manage your public portfolio bio, availability status, core stack, and social links."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Profile" },
          ]}
        />
        <AdminEmptyState
          icon={<UserRound className="size-5" />}
          title="No author profile configured yet"
          description="Your database doesn't have an author profile record yet. Initialize with starter defaults or start from scratch, then save to persist."
          chips={PROFILE_EMPTY_CHIPS}
          actions={
            <>
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                onClick={() =>
                  setStarterDraft(toAdminProfileInput(INITIAL_ADMIN_PROFILE))
                }
              >
                <Plus className="size-3.5" />
                <span>Create with Defaults</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStarterDraft(EMPTY_ADMIN_PROFILE)}
              >
                Start Blank
              </Button>
            </>
          }
        />
      </div>
    )
  }

  return (
    <ProfileFormContent
      initialValues={formInitialValues}
      isNewRecord={!savedProfile}
      onResetNewRecord={() => setStarterDraft(null)}
    />
  )
}

interface ProfileFormContentProps {
  initialValues: AdminProfileInput
  isNewRecord: boolean
  onResetNewRecord: () => void
}

function ProfileFormContent({
  initialValues,
  isNewRecord,
  onResetNewRecord,
}: ProfileFormContentProps) {
  const updateMutation = useUpdateAdminProfileMutation()
  const [justSaved, setJustSaved] = useState(false)
  const { confirm, ConfirmDialog } = useAdminConfirm()

  const form = useForm<AdminProfileInput>({
    resolver: zodResolver(adminProfileSchema),
    values: initialValues,
    mode: "onChange",
  })

  const { isDirty } = form.formState
  const hasPendingChanges = isNewRecord || isDirty

  const onSubmit = async (values: AdminProfileInput) => {
    const saved = await macToast.promise(updateMutation.mutateAsync(values), {
      loading: {
        title: "Saving Profile...",
        subtitle: "Neon DB",
        description: "Updating portfolio bio, stack, and social links.",
      },
      success: {
        title: "Profile Saved",
        subtitle: "Synced",
        description: "Author profile has been updated.",
      },
      error: (err) => ({
        title: "Save Failed",
        subtitle: "Validation / Server",
        description:
          err instanceof Error ? err.message : "Unable to save profile.",
      }),
    })

    if (saved) {
      form.reset(toAdminProfileInput(saved))
      setJustSaved(true)
      window.setTimeout(() => {
        setJustSaved(false)
      }, 2500)
    }
  }

  const handleSave = () => {
    void form.handleSubmit(onSubmit)()
  }

  const handleDiscard = async () => {
    if (!hasPendingChanges) return

    const ok = await confirm({
      title: "Discard unsaved profile changes?",
      description:
        "All edits made since your last save will be reverted back to the saved profile state.",
      variant: "warning",
      confirmText: "Discard changes",
      cancelText: "Keep editing",
    })

    if (!ok) return
    if (isNewRecord) {
      onResetNewRecord()
    } else {
      form.reset(initialValues)
    }
    setJustSaved(false)
  }

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          handleSave()
        }}
        className="flex flex-1 flex-col gap-6"
      >
        <AdminPageHeader
          title={
            <span className="inline-flex items-center gap-2.5">
              <span>Author Profile</span>
              {hasPendingChanges ? (
                <Badge
                  variant="outline"
                  className="border-amber-500/30 bg-amber-500/10 text-[11px] font-medium text-amber-700 dark:text-amber-400"
                >
                  Unsaved changes
                </Badge>
              ) : justSaved ? (
                <Badge
                  variant="outline"
                  className="border-emerald-500/30 bg-emerald-500/10 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                >
                  Saved
                </Badge>
              ) : null}
            </span>
          }
          description="Manage your public portfolio bio, availability status, core stack, and social links."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Profile" },
          ]}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5" asChild>
                <Link to="/profile" target="_blank">
                  <ExternalLink className="size-3.5" />
                  <span>View Public Profile</span>
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                disabled={!hasPendingChanges || updateMutation.isPending}
                onClick={() => void handleDiscard()}
              >
                <RotateCcw className="size-3.5" />
                <span>Discard</span>
              </Button>

              <Button
                type="submit"
                size="sm"
                className="gap-1.5"
                disabled={!hasPendingChanges || updateMutation.isPending}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : justSaved ? (
                  <Check className="size-3.5" />
                ) : (
                  <Save className="size-3.5" />
                )}
                <span>
                  {updateMutation.isPending
                    ? "Saving..."
                    : justSaved
                      ? "Saved"
                      : "Save Profile"}
                </span>
              </Button>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex min-w-0 flex-col gap-6">
            <ProfileIdentityCard />
            <ProfileBioStackCard />
            <ProfileSocialLinksCard />
            <ProfileSecurityCard />
            <ProfileEmailNotificationsCard />
          </div>

          <ProfilePreviewSidebar />
        </div>

        <AdminUnsavedBar
          visible={hasPendingChanges || updateMutation.isPending}
          isSaving={updateMutation.isPending}
          saveLabel="Save Profile"
          onDiscard={() => void handleDiscard()}
          onSave={handleSave}
        />

        <ConfirmDialog />
      </form>
    </FormProvider>
  )
}
