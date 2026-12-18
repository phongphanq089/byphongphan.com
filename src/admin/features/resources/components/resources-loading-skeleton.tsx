import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function ResourcesLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading resources"
      className="flex flex-1 flex-col gap-5"
    >
      {/* Stats Strip Skeleton */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-4 py-3.5"
          >
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-12" />
            </div>
            <Skeleton className="size-9 rounded-lg" />
          </div>
        ))}
      </div>

      {/* Table Card Skeleton */}
      <AdminContentCard padding="none" minHeight="min-h-0" className="flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-28" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-8 w-24" />
          </div>
        </div>

        <div className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 rounded-lg border border-border/60 p-3"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-16 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </div>
              <div className="hidden items-center gap-3 sm:flex">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </AdminContentCard>
    </div>
  )
}
