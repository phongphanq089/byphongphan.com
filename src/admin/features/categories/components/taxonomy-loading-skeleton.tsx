import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function TaxonomyLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading categories and tags"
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
              <Skeleton className="h-3 w-24" />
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
            <Skeleton className="h-8 w-24" />
          </div>
          <Skeleton className="h-8 w-56" />
        </div>

        <div className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 rounded-lg border border-border/60 p-3.5"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-3 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-36" />
                  <Skeleton className="h-3 w-56" />
                </div>
              </div>
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          ))}
        </div>
      </AdminContentCard>
    </div>
  )
}
