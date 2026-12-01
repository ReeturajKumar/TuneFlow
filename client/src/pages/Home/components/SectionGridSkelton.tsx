// matches SectionGrid: heading lines + a row of square covers with two text lines
const SectionGridSkelton = () => (
  <div className="mb-8 animate-pulse">
    <div className="mb-1.5 h-4 w-32 rounded bg-zinc-800" />
    <div className="mb-3 h-3 w-48 rounded bg-zinc-900" />
    <div className="grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-square rounded-2xl bg-zinc-800" />
          <div className="mt-2 h-3 w-3/4 rounded bg-zinc-800" />
          <div className="mt-1.5 h-2.5 w-1/2 rounded bg-zinc-900" />
        </div>
      ))}
    </div>
  </div>
);

export default SectionGridSkelton;
