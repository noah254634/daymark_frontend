/** Animated placeholder skeleton blocks */
export function SkeletonBlock({ className = '' }) {
  return (
    <div
      className={`animate-pulse bg-gray-200 rounded-xs ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`animate-pulse bg-gray-200 rounded-xs h-4 ${
            i === lines - 1 ? 'w-3/4' : 'w-full'
          }`}
        />
      ))}
    </div>
  );
}

/** Pre-composed article card skeleton */
export function ArticleCardSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <SkeletonBlock className="h-48 w-full" />
      <SkeletonBlock className="h-3 w-20" />
      <SkeletonBlock className="h-5 w-full" />
      <SkeletonBlock className="h-5 w-4/5" />
      <SkeletonText lines={2} />
    </div>
  );
}

/** Pre-composed hero skeleton */
export function HeroSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" aria-hidden="true">
      <div className="lg:col-span-2 flex flex-col gap-4">
        <SkeletonBlock className="h-80 w-full" />
        <SkeletonBlock className="h-6 w-3/4" />
        <SkeletonText lines={2} />
      </div>
      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3">
            <SkeletonBlock className="h-16 w-24 shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <SkeletonBlock className="h-3 w-16" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SkeletonBlock;
