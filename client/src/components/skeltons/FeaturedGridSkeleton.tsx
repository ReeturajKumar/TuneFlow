// matches the featured song cards: cover, two text lines, play circle
const FeaturedGridSkeleton = () => (
  // same layout as the real list: swipe columns of 4 rows on phones, grid on sm+
  <div className="-mx-1 grid auto-cols-[86%] grid-flow-col grid-rows-4 gap-x-3 gap-y-0.5 overflow-hidden px-1 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:grid-rows-none sm:gap-3 sm:px-0 lg:grid-cols-4">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="flex animate-pulse items-center gap-2.5 px-1 py-1 sm:gap-2.5 sm:rounded-2xl sm:bg-zinc-900 sm:p-2 sm:pr-2.5 sm:ring-1 sm:ring-zinc-800/80">
        <div className="size-10 shrink-0 rounded-lg bg-zinc-800 sm:size-12 sm:rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-3/4 rounded bg-zinc-800" />
          <div className="h-2.5 w-1/2 rounded bg-zinc-800" />
        </div>
        <div className="size-7 shrink-0 rounded-full bg-zinc-800 sm:size-8" />
      </div>
    ))}
  </div>
);

export default FeaturedGridSkeleton;
