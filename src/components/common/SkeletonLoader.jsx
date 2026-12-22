export function SkeletonBox({ className = '', ...props }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#efe5da]/90 ${className}`}
      aria-hidden="true"
      {...props}
    />
  )
}

export function TableSkeleton({ rows = 6, cols = 5, hasThumb = false }) {
  return (
    <div className="p-4 sm:p-5" aria-label="Loading table data">
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#efe5da] pb-3">
        {Array.from({ length: cols }).map((_, idx) => (
          <SkeletonBox
            key={`head-${idx}`}
            className={`h-3.5 ${idx === 0 ? 'w-32' : 'w-20'} ${idx === cols - 1 ? 'ml-auto' : ''}`}
          />
        ))}
      </div>

      <div className="space-y-3.5">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={`row-${rowIdx}`}
            className="flex items-center justify-between gap-4 border-b border-[#f5ede4] pb-3.5 last:border-b-0 last:pb-0"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {hasThumb && <SkeletonBox className="h-11 w-11 shrink-0 rounded-lg" />}
              <div className="space-y-1.5">
                <SkeletonBox className="h-3.5 w-36 sm:w-44" />
                {hasThumb && <SkeletonBox className="h-2.5 w-24" />}
              </div>
            </div>

            {Array.from({ length: Math.max(1, cols - 2) }).map((_, colIdx) => (
              <SkeletonBox
                key={`cell-${rowIdx}-${colIdx}`}
                className="hidden h-3.5 w-20 sm:block"
              />
            ))}

            <div className="flex shrink-0 items-center gap-2">
              <SkeletonBox className="h-6 w-16 rounded-full" />
              <SkeletonBox className="h-7 w-7 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CardGridSkeleton({ cards = 4, colsClass = 'sm:grid-cols-2 lg:grid-cols-4' }) {
  return (
    <div className={`grid grid-cols-1 gap-4 ${colsClass}`} aria-label="Loading cards">
      {Array.from({ length: cards }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-[#eee4da] bg-white p-5 shadow-[0_6px_20px_rgba(70,20,25,0.04)]"
        >
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-3 w-24" />
            <SkeletonBox className="h-9 w-9 rounded-xl" />
          </div>
          <SkeletonBox className="mt-4 h-7 w-28" />
          <SkeletonBox className="mt-2.5 h-3 w-32" />
        </div>
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading dashboard">
      <CardGridSkeleton cards={4} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#eee4da] bg-white p-5 shadow-[0_6px_20px_rgba(70,20,25,0.04)] lg:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <div className="space-y-1.5">
              <SkeletonBox className="h-4 w-40" />
              <SkeletonBox className="h-3 w-56" />
            </div>
            <SkeletonBox className="h-8 w-28 rounded-lg" />
          </div>
          <div className="flex h-52 items-end gap-3 pt-4">
            {[45, 70, 55, 85, 65, 92, 75, 60].map((h, idx) => (
              <SkeletonBox
                key={idx}
                className="flex-1 rounded-t-lg"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#eee4da] bg-white p-5 shadow-[0_6px_20px_rgba(70,20,25,0.04)] lg:col-span-4">
          <SkeletonBox className="h-4 w-36" />
          <SkeletonBox className="mt-1.5 h-3 w-44" />
          <div className="mt-6 space-y-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between">
                  <SkeletonBox className="h-3 w-24" />
                  <SkeletonBox className="h-3 w-10" />
                </div>
                <SkeletonBox className="h-2.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white shadow-[0_6px_20px_rgba(70,20,25,0.04)]">
        <TableSkeleton rows={5} cols={5} />
      </div>
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" aria-label="Loading profile">
      <div className="rounded-2xl border border-[#eee4da] bg-white p-6 shadow-[0_6px_20px_rgba(70,20,25,0.04)] lg:col-span-4">
        <div className="flex flex-col items-center">
          <SkeletonBox className="h-24 w-24 rounded-full" />
          <SkeletonBox className="mt-4 h-5 w-40" />
          <SkeletonBox className="mt-2 h-3.5 w-48" />
          <SkeletonBox className="mt-3 h-6 w-24 rounded-full" />
        </div>
      </div>
      <div className="rounded-2xl border border-[#eee4da] bg-white p-6 shadow-[0_6px_20px_rgba(70,20,25,0.04)] lg:col-span-8">
        <SkeletonBox className="h-5 w-44" />
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SkeletonBox className="h-11 w-full rounded-xl" />
          <SkeletonBox className="h-11 w-full rounded-xl" />
          <SkeletonBox className="h-11 w-full rounded-xl sm:col-span-2" />
        </div>
        <SkeletonBox className="mt-5 h-10 w-36 rounded-lg" />
      </div>
    </div>
  )
}
