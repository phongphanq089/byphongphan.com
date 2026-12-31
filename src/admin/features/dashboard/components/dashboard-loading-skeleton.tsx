import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function DashboardLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard overview"
      className="flex flex-1 flex-col gap-6"
    >
      {/* Analytics Hero Skeleton */}
      <div className="space-y-4 rounded-2xl border border-border/70 bg-card p-5">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="space-y-2 rounded-xl border border-border/50 p-3"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-24" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-border/50 p-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-72 rounded-lg" />
          <Skeleton className="h-8 w-40 rounded-lg" />
        </div>

        <Skeleton className="h-[310px] w-full rounded-xl" />
      </div>

      {/* Top Pages + Breakdown Row */}
      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <AdminContentCard
            title={<Skeleton className="h-4 w-36" />}
            description={<Skeleton className="mt-1 h-3 w-52" />}
            minHeight="min-h-0"
            padding="default"
          >
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-11 w-full rounded-lg" />
              ))}
            </div>
          </AdminContentCard>
        </div>

        <div className="xl:col-span-5">
          <AdminContentCard
            title={<Skeleton className="h-4 w-36" />}
            description={<Skeleton className="mt-1 h-3 w-48" />}
            minHeight="min-h-0"
            padding="default"
          >
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          </AdminContentCard>
        </div>
      </div>

      {/* Engagement + Sources Row */}
      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <AdminContentCard
            title={<Skeleton className="h-4 w-40" />}
            description={<Skeleton className="mt-1 h-3 w-52" />}
            minHeight="min-h-0"
            padding="default"
          >
            <Skeleton className="h-60 w-full rounded-lg" />
          </AdminContentCard>
        </div>

        <div className="xl:col-span-5">
          <AdminContentCard
            title={<Skeleton className="h-4 w-32" />}
            description={<Skeleton className="mt-1 h-3 w-44" />}
            minHeight="min-h-0"
            padding="default"
          >
            <Skeleton className="h-60 w-full rounded-lg" />
          </AdminContentCard>
        </div>
      </div>
    </div>
  )
}
