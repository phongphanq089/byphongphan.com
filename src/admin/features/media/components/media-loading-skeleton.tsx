import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function MediaLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading media library"
      className="flex flex-1 flex-col gap-6"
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
              <Skeleton className="h-6 w-14" />
            </div>
            <Skeleton className="size-9 rounded-lg" />
          </div>
        ))}
      </div>

      {/* Main Content Card Skeleton */}
      <AdminContentCard padding="none">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-8 w-28" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-border/70 bg-background"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-2 p-3">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </AdminContentCard>
    </div>
  )
}
