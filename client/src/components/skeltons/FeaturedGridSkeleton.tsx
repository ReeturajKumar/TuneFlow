// matches the featured song cards: cover, two text lines, play circle
const FeaturedGridSkeleton = () => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="flex animate-pulse items-center gap-2.5 rounded-2xl bg-zinc-900 p-2 pr-2.5 ring-1 ring-zinc-800/80">
        <div className="size-12 shrink-0 rounded-xl bg-zinc-800" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-3/4 rounded bg-zinc-800" />
          <div className="h-2.5 w-1/2 rounded bg-zinc-800" />
        </div>
        <div className="size-8 shrink-0 rounded-full bg-zinc-800" />
      </div>
    ))}
  </div>
);

export default FeaturedGridSkeleton;
