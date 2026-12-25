import { Skeleton } from "@/shared/ui/core/skeleton"

export function BlogIndexSkeleton() {
  return (
    <div className="w-full" aria-busy="true" aria-label="Loading blog posts">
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
        <Skeleton className="h-8 w-52 max-w-full rounded-md" />
      </div>

      {/* Featured spotlight */}
      <div className="grid gap-4 border-b border-border p-5 @[640px]:grid-cols-[1.2fr_1fr]">
        <Skeleton className="aspect-[16/9] w-full rounded-md" />
        <div className="flex flex-col justify-center space-y-3">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>

      {/* Article rows */}
      <div className="divide-y divide-border">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="flex items-start justify-between gap-4 px-5 py-5"
          >
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-center gap-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-full max-w-[65ch]" />
            </div>
            <Skeleton className="hidden h-16 w-24 shrink-0 rounded-md @[540px]:block" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function BlogPostSkeleton() {
  return (
    <article
      className="w-full"
      aria-busy="true"
      aria-label="Loading blog article"
    >
      {/* Top action bar */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-20 rounded-md" />
      </div>

      {/* Article header */}
      <header className="space-y-4 border-b border-border px-5 py-7">
        <div className="flex items-center gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-20" />
        </div>
        <Skeleton className="h-10 w-5/6" />
        <Skeleton className="h-5 w-2/3" />
        <div className="pt-2">
          <Skeleton className="aspect-[16/9] w-full rounded-lg" />
        </div>
      </header>

      {/* Content body */}
      <div className="space-y-4 px-5 py-8">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="mt-6 h-7 w-52" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-10/12" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </article>
  )
}
