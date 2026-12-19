interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return <div className={`skeleton rounded-lg ${className}`} aria-hidden="true" />;
}

/** Placeholder that matches the real listing card's footprint. */
export function PropertyCardSkeleton() {
  return (
    <div className="surface-card rounded-3xl overflow-hidden" aria-hidden="true">
      <Skeleton className="h-56 w-full rounded-none" />
      <div className="p-5 space-y-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-10 flex-1 rounded-full" />
          <Skeleton className="h-10 flex-1 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function PropertyGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <PropertyCardSkeleton key={index} />
      ))}
    </div>
  );
}

/** Full-page boot state used while the API round-trips. */
export function PageLoader({ label = 'Loading listings' }: { label?: string }) {
  return (
    <div
      className="max-w-7xl mx-auto px-6 md:px-10 py-16 space-y-10"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="space-y-4 max-w-2xl">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-12 w-4/5 rounded-2xl" />
      </div>
      <Skeleton className="h-20 w-full rounded-3xl" />
      <PropertyGridSkeleton count={3} />
      <span className="sr-only">{label}</span>
    </div>
  );
}
