import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function ProfileLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading author profile"
      className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      {/* Main Form Cards Skeleton */}
      <div className="flex min-w-0 flex-col gap-6">
        {/* Identity & Contact Card */}
        <AdminContentCard
          title={<Skeleton className="h-4 w-36" />}
          description={<Skeleton className="mt-1 h-3 w-64 max-w-full" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="space-y-5">
            <Skeleton className="h-16 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-9 w-full" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
        </AdminContentCard>

        {/* Biography & Core Stack Card */}
        <AdminContentCard
          title={<Skeleton className="h-4 w-44" />}
          description={<Skeleton className="mt-1 h-3 w-72 max-w-full" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="space-y-5">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-9 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          </div>
        </AdminContentCard>

        {/* Social Links Card */}
        <AdminContentCard
          title={<Skeleton className="h-4 w-44" />}
          description={<Skeleton className="mt-1 h-3 w-64 max-w-full" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full sm:col-span-2" />
          </div>
        </AdminContentCard>
      </div>

      {/* Preview Sidebar Skeleton */}
      <div className="flex flex-col gap-6">
        <AdminContentCard
          title={<Skeleton className="h-4 w-36" />}
          description={<Skeleton className="mt-1 h-3 w-44" />}
          minHeight="min-h-0"
          padding="default"
          className="flex-none"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3.5">
              <Skeleton className="size-14 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-8 w-full" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="size-8 rounded-full" />
            </div>
          </div>
        </AdminContentCard>

        <AdminContentCard
          title={<Skeleton className="h-4 w-40" />}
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
                  <Skeleton className="h-2.5 w-36" />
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
