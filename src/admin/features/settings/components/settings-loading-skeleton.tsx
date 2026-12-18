import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function SettingsLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading site settings"
      className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"
    >
      {/* Main Form Cards Skeleton */}
      <div className="flex min-w-0 flex-col gap-6">
        {/* General Card */}
        <AdminContentCard
          title={<Skeleton className="h-4 w-44" />}
          description={<Skeleton className="mt-1 h-3 w-72 max-w-full" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-20 w-full" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
        </AdminContentCard>

        {/* SEO & OpenGraph Card */}
        <AdminContentCard
          title={<Skeleton className="h-4 w-52" />}
          description={<Skeleton className="mt-1 h-3 w-64 max-w-full" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="space-y-5">
            <Skeleton className="aspect-[1.91/1] w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          </div>
        </AdminContentCard>

        {/* Favicons & Registry Card */}
        <AdminContentCard
          title={<Skeleton className="h-4 w-48" />}
          description={<Skeleton className="mt-1 h-3 w-68 max-w-full" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </AdminContentCard>
      </div>

      {/* Preview Sidebar Skeleton */}
      <div className="flex flex-col gap-6">
        <AdminContentCard
          title={<Skeleton className="h-4 w-40" />}
          description={<Skeleton className="mt-1 h-3 w-48" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="space-y-3 rounded-lg border border-border/60 p-3.5">
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-6 rounded-full" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-2.5 w-36" />
              </div>
            </div>
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-10 w-full" />
          </div>
        </AdminContentCard>

        <AdminContentCard
          title={<Skeleton className="h-4 w-36" />}
          description={<Skeleton className="mt-1 h-3 w-44" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <Skeleton className="aspect-[1.91/1] w-full rounded-lg" />
        </AdminContentCard>

        <AdminContentCard
          title={<Skeleton className="h-4 w-36" />}
          description={<Skeleton className="mt-1 h-3 w-48" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center justify-between">
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-2.5 w-40" />
                </div>
                <Skeleton className="h-5 w-9 rounded-full" />
              </div>
            ))}
          </div>
        </AdminContentCard>
      </div>
    </div>
  )
}
