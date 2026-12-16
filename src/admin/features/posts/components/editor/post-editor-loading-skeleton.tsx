import { Skeleton } from "@/shared/ui/core/skeleton"

export function PostEditorLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading article editor"
      className="flex min-h-[calc(100svh-8.5rem)] flex-1 flex-col gap-5"
    >
      {/* Header Skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-14" />
          </div>
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-3.5 w-80 max-w-full" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-20 rounded-md" />
          <Skeleton className="h-8 w-24 rounded-md" />
          <Skeleton className="h-8 w-20 rounded-md" />
        </div>
      </div>

      {/* Main Two-Column Editor Layout */}
      <div className="grid flex-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left Column: Headline Card + Content Frame */}
        <div className="flex flex-col gap-5">
          <div className="space-y-4 rounded-xl border border-border/70 bg-card p-5">
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-14" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-20 w-full rounded-lg" />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
            <div className="flex flex-wrap items-center gap-2 border-b border-border/70 px-4 py-2.5">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="size-7 rounded-md" />
              ))}
            </div>
            <div className="space-y-3 p-5">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="mt-4 h-36 w-full rounded-lg" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Publishing, Cover, Taxonomy, Series */}
        <div className="flex flex-col gap-5">
          {/* Publishing Card */}
          <div className="space-y-4 rounded-xl border border-border/70 bg-card p-4">
            <Skeleton className="h-4 w-24" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-9 w-full rounded-lg" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
            <Skeleton className="h-9 w-full rounded-lg" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-9 rounded-full" />
            </div>
          </div>

          {/* Cover Image Card */}
          <div className="space-y-3 rounded-xl border border-border/70 bg-card p-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="aspect-[16/9] w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>

          {/* Taxonomy & Series Cards */}
          <div className="space-y-3 rounded-xl border border-border/70 bg-card p-4">
            <Skeleton className="h-4 w-32" />
            <div className="flex flex-wrap gap-1.5">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border/70 bg-card p-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  )
}
