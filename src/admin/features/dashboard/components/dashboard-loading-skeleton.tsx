import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function DashboardLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard overview"
      className="flex flex-1 flex-col gap-6"
    >
      {/* KPI Strip Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-xl border border-border/70 bg-card p-4"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="size-8 rounded-lg" />
            </div>
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>

      {/* Traffic + Sources Row */}
      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminContentCard
            title={<Skeleton className="h-4 w-36" />}
            description={<Skeleton className="mt-1 h-3 w-52" />}
            minHeight="min-h-0"
            padding="default"
          >
            <Skeleton className="h-64 w-full rounded-lg" />
          </AdminContentCard>
        </div>

        <AdminContentCard
          title={<Skeleton className="h-4 w-32" />}
          description={<Skeleton className="mt-1 h-3 w-44" />}
          minHeight="min-h-0"
          padding="default"
        >
          <Skeleton className="h-64 w-full rounded-lg" />
        </AdminContentCard>
      </div>

      {/* Engagement + Top Pages Row */}
      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-2">
        <AdminContentCard
          title={<Skeleton className="h-4 w-40" />}
          description={<Skeleton className="mt-1 h-3 w-52" />}
          minHeight="min-h-0"
          padding="default"
        >
          <Skeleton className="h-56 w-full rounded-lg" />
        </AdminContentCard>

        <AdminContentCard
          title={<Skeleton className="h-4 w-28" />}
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
  )
}
