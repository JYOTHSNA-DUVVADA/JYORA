export const SkeletonCard = () => (
  <div className="card overflow-hidden">
    <div className="shimmer-base aspect-[4/5] w-full rounded-t-xl" />
    <div className="p-4 space-y-3">
      <div className="shimmer-base h-3 w-2/3 rounded" />
      <div className="shimmer-base h-5 w-full rounded" />
      <div className="shimmer-base h-4 w-1/3 rounded" />
      <div className="flex gap-2">
        <div className="shimmer-base h-4 w-1/4 rounded" />
        <div className="shimmer-base h-4 w-1/4 rounded" />
      </div>
    </div>
  </div>
);

export const SkeletonGrid = ({ count = 8 }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export const SkeletonDetail = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
    <div className="shimmer-base aspect-square rounded-2xl" />
    <div className="space-y-4">
      <div className="shimmer-base h-4 w-1/4 rounded" />
      <div className="shimmer-base h-8 w-3/4 rounded" />
      <div className="shimmer-base h-6 w-1/3 rounded" />
      <div className="space-y-2 mt-6">
        {[...Array(4)].map((_, i) => <div key={i} className="shimmer-base h-4 w-full rounded" />)}
      </div>
      <div className="shimmer-base h-12 w-full rounded-xl mt-6" />
    </div>
  </div>
);

export const SkeletonRow = () => (
  <div className="flex items-center gap-4 p-4">
    <div className="shimmer-base w-16 h-16 rounded-lg flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="shimmer-base h-4 w-3/4 rounded" />
      <div className="shimmer-base h-3 w-1/2 rounded" />
    </div>
    <div className="shimmer-base h-6 w-20 rounded" />
  </div>
);
