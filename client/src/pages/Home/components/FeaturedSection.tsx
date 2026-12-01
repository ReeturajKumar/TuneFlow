import { Pause, Play } from "lucide-react";
import FeaturedGridSkeleton from "@/components/skeltons/FeaturedGridSkeleton";
import SectionHeader from "@/components/SectionHeader";
import Equalizer from "@/components/Equalizer";
import { useMusicStore } from "@/stores/useMusicStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { cn } from "@/lib/utils";
import { Song } from "@/types";

const formatDuration = (seconds: number) => {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// whole card is one button: click to play, click again to pause
const FeaturedCard = ({ song }: { song: Song }) => {
  const { currentSong, isPlaying, setCurrentSong, tooglePlay } = usePlayerStore();
  const isCurrent = currentSong?._id === song._id;
  const isActive = isCurrent && isPlaying;

  return (
    <button
      type="button"
      onClick={() => (isCurrent ? tooglePlay() : setCurrentSong(song))}
      aria-label={isActive ? `Pause ${song.title}` : `Play ${song.title} by ${song.artist}`}
      className={cn(
        "flex w-full snap-start items-center gap-2.5 rounded-lg px-1 py-1 text-left sm:gap-2.5 sm:rounded-2xl sm:p-2 sm:pr-2.5 sm:ring-1",
        isCurrent
          ? "bg-gradient-to-r from-[#6c63ff]/25 via-[#6c63ff]/10 to-transparent sm:to-zinc-900 sm:ring-[#6c63ff]/40"
          : "sm:bg-zinc-900 sm:ring-zinc-800/80"
      )}
    >
      <div className="relative size-10 shrink-0 overflow-hidden rounded-lg sm:size-12 sm:rounded-xl">
        <img src={song.imageUrl} alt="" className="size-full object-cover" />
        {isActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
            <Equalizer className="h-4" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-[13px] font-semibold leading-tight sm:text-sm sm:leading-normal", isCurrent ? "text-[#a79fff]" : "text-white")}>
          {song.title}
        </p>
        <p className="truncate text-[11px] text-zinc-400 sm:text-xs">{song.artist}</p>
      </div>

      <span className="hidden shrink-0 text-xs tabular-nums text-zinc-500 sm:inline lg:hidden">{formatDuration(song.duration)}</span>

      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full sm:size-8",
          isCurrent ? "bg-[#6c63ff] text-white" : "bg-white/10 text-white"
        )}
        aria-hidden="true"
      >
        {isActive ? <Pause className="size-3.5 fill-current" /> : <Play className="ml-0.5 size-3.5 fill-current" />}
      </span>
    </button>
  );
};

const FeaturedSection = () => {
  const { isLoading, featuredSongs, error } = useMusicStore();

  return (
    <section className="mb-6 sm:mb-8" aria-labelledby="featured-heading">
      <SectionHeader id="featured-heading" title="Featured Tracks" subtitle="Hand-picked songs to start your session" />
      {isLoading ? (
        <FeaturedGridSkeleton />
      ) : error ? (
        <p className="text-sm text-red-400">{error}</p>
      ) : (
        // phones: swipeable columns of 4 rows, next column peeking in; sm+: regular grid
        <div className="-mx-1 grid auto-cols-[86%] grid-flow-col grid-rows-4 gap-x-3 gap-y-0.5 overflow-x-auto px-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:grid-rows-none sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {featuredSongs.map((song) => (
            <FeaturedCard key={song._id} song={song} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FeaturedSection;
