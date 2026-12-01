import { useEffect, useId, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import SectionHeader from "@/components/SectionHeader";
import Equalizer from "@/components/Equalizer";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { cn } from "@/lib/utils";
import { Song } from "@/types";
import SectionGridSkelton from "./SectionGridSkelton";

// songs per page: one row of 6 on wide screens
const VISIBLE = 6;

type SectionGridProps = {
  title: string;
  subtitle?: string;
  songs: Song[];
  isLoading: boolean;
};

// whole card is one button: click to play, click again to pause
const SongCard = ({ song }: { song: Song }) => {
  const { currentSong, isPlaying, setCurrentSong, tooglePlay } = usePlayerStore();
  const isCurrent = currentSong?._id === song._id;
  const isActive = isCurrent && isPlaying;

  return (
    <button
      type="button"
      onClick={() => (isCurrent ? tooglePlay() : setCurrentSong(song))}
      aria-label={isActive ? `Pause ${song.title}` : `Play ${song.title} by ${song.artist}`}
      className="w-full text-left"
    >
      <div
        className={cn(
          "relative aspect-square overflow-hidden rounded-2xl ring-2",
          isCurrent ? "ring-[#6c63ff]" : "ring-transparent"
        )}
      >
        <img src={song.imageUrl} alt="" className="size-full object-cover" />
        {/* play badge always visible on the cover's corner */}
        <span
          className={cn(
            "absolute bottom-2 right-2 flex size-8 items-center justify-center rounded-full shadow-lg",
            isCurrent ? "bg-[#6c63ff] text-white" : "bg-white text-black"
          )}
          aria-hidden="true"
        >
          {isActive ? <Equalizer className="h-3" /> : <Play className="ml-0.5 size-3.5 fill-current" />}
        </span>
      </div>
      <p className={cn("mt-2 truncate text-sm font-semibold", isCurrent ? "text-[#a79fff]" : "text-white")}>
        {song.title}
      </p>
      <p className="truncate text-xs text-zinc-400">{song.artist}</p>
    </button>
  );
};

const arrowBtn =
  "flex size-8 items-center justify-center rounded-full bg-zinc-900 text-white ring-1 ring-zinc-800 disabled:cursor-not-allowed disabled:opacity-30";

const SectionGrid = ({ title, subtitle, songs, isLoading }: SectionGridProps) => {
  const [page, setPage] = useState(0);
  const headingId = useId();

  // new results (e.g. a new search) start again from the first page
  useEffect(() => {
    setPage(0);
  }, [songs]);

  if (isLoading) return <SectionGridSkelton />;

  const pageCount = Math.max(1, Math.ceil(songs.length / VISIBLE));
  const current = Math.min(page, pageCount - 1);
  const displayed = songs.slice(current * VISIBLE, current * VISIBLE + VISIBLE);

  // prev/next arrows at the right end of the title row
  const arrows =
    pageCount > 1 ? (
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setPage(current - 1)}
          disabled={current === 0}
          aria-label="Previous songs"
          className={arrowBtn}
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setPage(current + 1)}
          disabled={current >= pageCount - 1}
          aria-label="Next songs"
          className={arrowBtn}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    ) : null;

  return (
    <section className="mb-8" aria-labelledby={title ? headingId : undefined}>
      {title ? (
        <SectionHeader id={headingId} title={title} subtitle={subtitle} action={arrows} />
      ) : (
        // pages without a heading (e.g. Recently played) still get the arrows
        arrows && <div className="mb-3 flex justify-end">{arrows}</div>
      )}

      <div className="grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
        {displayed.map((song) => (
          <SongCard key={song._id} song={song} />
        ))}
      </div>
    </section>
  );
};

export default SectionGrid;
