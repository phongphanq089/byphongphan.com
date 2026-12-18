import { AdminContentCard } from "@/admin"
import { Skeleton } from "@/shared/ui/core/skeleton"

export function PostsLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading blog posts"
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

      {/* Main Content Card Skeleton */}
      <AdminContentCard padding="none" minHeight="min-h-0" className="flex-1">
        {/* Toolbar Skeleton */}
        <div className="flex flex-col gap-3 border-b border-border/70 px-5 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Skeleton className="h-7 w-16 rounded-md" />
              <Skeleton className="h-7 w-20 rounded-md" />
              <Skeleton className="h-7 w-16 rounded-md" />
              <Skeleton className="h-7 w-20 rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-52 rounded-md" />
              <Skeleton className="h-8 w-28 rounded-md" />
              <Skeleton className="h-8 w-16 rounded-md" />
            </div>
          </div>
        </div>

        {/* Rows Skeleton */}
        <div className="space-y-3 px-5 py-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-lg border border-border/60 bg-background/40 p-3"
            >
              <Skeleton className="size-4 rounded" />
              <Skeleton className="h-11 w-16 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="hidden h-5 w-24 rounded-full md:block" />
              <Skeleton className="hidden h-5 w-20 rounded-full lg:block" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </AdminContentCard>
    </div>
  )
}
