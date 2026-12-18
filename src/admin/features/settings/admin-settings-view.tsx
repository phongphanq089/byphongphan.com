import { zodResolver } from "@hookform/resolvers/zod"
import {
  Check,
  Globe,
  Image as ImageIcon,
  Loader2,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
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

import { SettingsGeneralCard } from "./components/settings-general-card"
import { SettingsIconsRegistryCard } from "./components/settings-icons-registry-card"
import { SettingsLoadingSkeleton } from "./components/settings-loading-skeleton"
import { SettingsPreviewSidebar } from "./components/settings-preview-sidebar"
import { SettingsSeoSocialCard } from "./components/settings-seo-social-card"
import { INITIAL_SITE_SETTINGS } from "./mock-data"
import { type SiteSettingsInput, siteSettingsSchema } from "./settings.validate"
import type { AdminSiteSettingsData } from "./types"
import {
  useSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
} from "./use-site-settings"

const SETTINGS_EMPTY_CHIPS: UnboxingChipItem[] = [
  {
    id: "seo",
    title: "SEO & Metadata",
    description: "Title, description & keywords",
    icon: Search,
  },
  {
    id: "og",
    title: "OpenGraph & X Card",
    description: "Social share image via ImageKit",
    icon: ImageIcon,
  },
  {
    id: "favicons",
    title: "Favicons & Registry",
    description: "Icons & @byphongphan endpoints",
    icon: Package,
  },
  {
    id: "platform",
    title: "Indexing & Sitemap",
    description: "Crawling & analytics flags",
    icon: Globe,
  },
]

const EMPTY_SITE_SETTINGS: SiteSettingsInput = {
  siteName: "",
  siteTitle: "",
  siteDescription: "",
  siteUrl: "",
  locale: "en_US",
  themeColor: "#09090b",
  ogImage: "",
  twitterHandle: "",
  twitterCard: "summary_large_image",
  keywords: [],
  noIndex: false,
  favicon: "/favicon.ico",
  faviconSvg: "/favicon.svg",
  faviconDarkSvg: "/favicon-dark.svg",
  appleTouchIcon: "/apple-touch-icon.png",
  registryNamespace: "",
  registryUrlTemplate: "",
  repoUrl: "",
  enableSitemap: true,
  enableAnalytics: true,
  maintenanceMode: false,
}

function toSiteSettingsInput(
  data: AdminSiteSettingsData | SiteSettingsInput
): SiteSettingsInput {
  return {
    siteName: data.siteName,
    siteTitle: data.siteTitle,
    siteDescription: data.siteDescription,
    siteUrl: data.siteUrl,
    locale: data.locale,
    themeColor: data.themeColor,
    ogImage: data.ogImage,
    twitterHandle: data.twitterHandle,
    twitterCard: data.twitterCard,
    keywords: data.keywords,
    noIndex: data.noIndex,
    favicon: data.favicon,
    faviconSvg: data.faviconSvg,
    faviconDarkSvg: data.faviconDarkSvg,
    appleTouchIcon: data.appleTouchIcon,
    registryNamespace: data.registryNamespace,
    registryUrlTemplate: data.registryUrlTemplate,
    repoUrl: data.repoUrl,
    enableSitemap: data.enableSitemap,
    enableAnalytics: data.enableAnalytics,
    maintenanceMode: data.maintenanceMode,
  }
}

export function AdminSettingsView() {
  const {
    data: savedSettings,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useSiteSettingsQuery()

  const [starterDraft, setStarterDraft] = useState<SiteSettingsInput | null>(
    null
  )

  const formInitialValues = useMemo(() => {
    if (savedSettings) return toSiteSettingsInput(savedSettings)
    return starterDraft
  }, [savedSettings, starterDraft])

  if (isPending) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <AdminPageHeader
          title="Site Settings & SEO"
          description="Configure global metadata, OpenGraph cards, SEO keywords, favicons, and registry endpoints."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Settings" },
          ]}
        />
        <SettingsLoadingSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <AdminPageHeader
          title="Site Settings & SEO"
          description="Configure global metadata, OpenGraph cards, SEO keywords, favicons, and registry endpoints."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Settings" },
          ]}
        />
        <AdminErrorState
          title="Failed to load site settings"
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
          title="Site Settings & SEO"
          description="Configure global metadata, OpenGraph cards, SEO keywords, favicons, and registry endpoints."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Settings" },
          ]}
        />
        <AdminEmptyState
          icon={<SlidersHorizontal className="size-5" />}
          title="No site settings configured yet"
          description="Your database doesn't have a site configuration record yet. Initialize with starter defaults or start from scratch, then save to persist."
          chips={SETTINGS_EMPTY_CHIPS}
          actions={
            <>
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                onClick={() =>
                  setStarterDraft(toSiteSettingsInput(INITIAL_SITE_SETTINGS))
                }
              >
                <Plus className="size-3.5" />
                <span>Create with Defaults</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStarterDraft(EMPTY_SITE_SETTINGS)}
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
    <SettingsFormContent
      initialValues={formInitialValues}
      isNewRecord={!savedSettings}
      onResetNewRecord={() => setStarterDraft(null)}
    />
  )
}

interface SettingsFormContentProps {
  initialValues: SiteSettingsInput
  isNewRecord: boolean
  onResetNewRecord: () => void
}

function SettingsFormContent({
  initialValues,
  isNewRecord,
  onResetNewRecord,
}: SettingsFormContentProps) {
  const updateMutation = useUpdateSiteSettingsMutation()
  const [justSaved, setJustSaved] = useState(false)
  const { confirm, ConfirmDialog } = useAdminConfirm()

  const form = useForm<SiteSettingsInput>({
    resolver: zodResolver(siteSettingsSchema),
    values: initialValues,
    mode: "onChange",
  })

  const { isDirty } = form.formState
  const hasPendingChanges = isNewRecord || isDirty

  const onSubmit = async (values: SiteSettingsInput) => {
    const saved = await macToast.promise(updateMutation.mutateAsync(values), {
      loading: {
        title: "Saving Site Settings...",
        subtitle: "Neon DB",
        description: "Updating SEO metadata and platform configuration.",
      },
      success: {
        title: "Settings Saved",
        subtitle: "Synced",
        description: "Site configuration has been updated.",
      },
      error: (err) => ({
        title: "Save Failed",
        subtitle: "Validation / Server",
        description:
          err instanceof Error ? err.message : "Unable to save settings.",
      }),
    })

    if (saved) {
      form.reset(toSiteSettingsInput(saved))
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
      title: "Discard unsaved settings?",
      description:
        "All changes made to site metadata, SEO tags, and platform preferences will be reverted.",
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
              <span>Site Settings &amp; SEO</span>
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
          description="Configure global metadata, OpenGraph cards, SEO keywords, favicons, and registry endpoints."
          breadcrumbs={[
            { label: "Admin", href: "/admin" },
            { label: "System & Media" },
            { label: "Settings" },
          ]}
          actions={
            <div className="flex flex-wrap items-center gap-2">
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
                      : "Save Settings"}
                </span>
              </Button>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-6">
            <SettingsGeneralCard />
            <SettingsSeoSocialCard />
            <SettingsIconsRegistryCard />
          </div>

          <SettingsPreviewSidebar />
        </div>

        <AdminUnsavedBar
          visible={hasPendingChanges || updateMutation.isPending}
          isSaving={updateMutation.isPending}
          saveLabel="Save Settings"
          onDiscard={() => void handleDiscard()}
          onSave={handleSave}
        />

        <ConfirmDialog />
      </form>
    </FormProvider>
  )
}
