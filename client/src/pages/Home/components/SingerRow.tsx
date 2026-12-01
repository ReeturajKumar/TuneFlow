import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useMusicStore } from "@/stores/useMusicStore";
import SectionHeader from "@/components/SectionHeader";

const arrowBtn =
  "flex size-8 items-center justify-center rounded-full bg-zinc-900 text-white ring-1 ring-zinc-800 disabled:cursor-not-allowed disabled:opacity-30";

// round singer profiles under the playlist cards; most-listened first
const SingerRow = () => {
  const { singers, singersLoading, fetchSingers } = useMusicStore();

  useEffect(() => {
    fetchSingers({ silent: true });
  }, [fetchSingers]);

  // arrows scroll the row by about one view; each is disabled at its end
  const rowRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const updateEdges = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  }, []);
  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges, singers.length]);
  const scroll = (dir: 1 | -1) =>
    rowRef.current?.scrollBy({ left: dir * rowRef.current.clientWidth * 0.8, behavior: "smooth" });

  if (singersLoading && singers.length === 0) {
    return (
      <div className="mb-8 flex gap-5 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex w-24 shrink-0 flex-col items-center gap-2">
            <div className="size-24 animate-pulse rounded-full bg-zinc-800" />
            <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
          </div>
        ))}
      </div>
    );
  }
  if (singers.length === 0) return null;

  const sorted = [...singers].sort(
    (a, b) => b.totalPlays - a.totalPlays || b.songCount - a.songCount || a.name.localeCompare(b.name)
  );

  return (
    <section className="mb-8" aria-labelledby="singers-heading">
      <SectionHeader id="singers-heading" title="Popular Singers" subtitle="The voices everyone's listening to right now"
        action={
          !(edges.start && edges.end) && (
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => scroll(-1)} disabled={edges.start} aria-label="Previous singers" className={arrowBtn}>
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" onClick={() => scroll(1)} disabled={edges.end} aria-label="Next singers" className={arrowBtn}>
                <ChevronRight className="size-4" />
              </button>
            </div>
          )
        }
      />
      <ul ref={rowRef} onScroll={updateEdges} className="-mx-1 flex snap-x gap-5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sorted.map((singer) => (
          <li key={singer._id} className="w-24 shrink-0 snap-start">
            {/* opens all of this singer's songs via search */}
            <Link to={`/search?q=${encodeURIComponent(singer.name)}`} className="flex flex-col items-center text-center">
              <img
                src={singer.imageUrl}
                alt=""
                className="size-24 rounded-full object-cover ring-2 ring-zinc-800"
              />
              <p className="mt-2 w-full truncate text-sm font-semibold text-white">{singer.name}</p>
              <p className="text-xs text-zinc-400">
                {singer.songCount} {singer.songCount === 1 ? "song" : "songs"}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SingerRow;
