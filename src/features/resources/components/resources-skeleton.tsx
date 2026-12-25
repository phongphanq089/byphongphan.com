import { Skeleton } from "@/shared/ui/core/skeleton"

export function ResourcesPageSkeleton() {
  return (
    <div className="w-full" aria-busy="true" aria-label="Loading resources">
      {/* Header band */}
      <div className="space-y-3 border-b border-border px-5 py-7">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-9 w-56 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-14 rounded-md" />
          <Skeleton className="h-7 w-20 rounded-md" />
          <Skeleton className="h-7 w-24 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-44 max-w-full rounded-md" />
        </div>
      </div>

      {/* Grid of resource cards */}
      <div className="grid grid-cols-2 divide-x divide-y divide-border @[760px]:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="space-y-3 p-3 @[520px]:p-5">
            <Skeleton className="aspect-[16/9] w-full rounded-md" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 shrink-0 rounded-sm @[520px]:size-5" />
              <Skeleton className="h-4 w-3/5" />
            </div>
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  )
}
