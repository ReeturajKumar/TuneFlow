import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMusicStore } from "@/stores/useMusicStore";
import PlaylistCard from "@/components/PlaylistCard";
import { PLAYLIST_COLORS } from "@/lib/playlistColors";

// playlists per page; arrows appear only when there are more
const CARD_COUNT = 7;
const arrowBtn =
  "flex size-8 items-center justify-center rounded-full bg-zinc-900 text-white ring-1 ring-zinc-800 disabled:cursor-not-allowed disabled:opacity-30";

const PlaylistCards = () => {
  // albums are loaded once by the sidebar (LeftLayout), which is always mounted
  const { albums, isLoading } = useMusicStore();
  const [page, setPage] = useState(0);

  if (isLoading && albums.length === 0) {
    return (
      <div className="mb-8 flex gap-3 overflow-hidden">
        {Array.from({ length: CARD_COUNT }).map((_, i) => (
          <div key={i} className="h-52 w-36 shrink-0 animate-pulse rounded-3xl bg-zinc-800 sm:h-56 sm:w-40" />
        ))}
      </div>
    );
  }
  if (albums.length === 0) return null;

  const pageCount = Math.ceil(albums.length / CARD_COUNT);
  const current = Math.min(page, pageCount - 1); // stays valid if playlists are removed
  const start = current * CARD_COUNT;

  return (
    <section className="mb-8" aria-label="Your playlists">
      {pageCount > 1 && (
        <div className="mb-3 flex justify-end gap-2">
          <button type="button" onClick={() => setPage(current - 1)} disabled={current === 0} aria-label="Previous playlists" className={arrowBtn}>
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={() => setPage(current + 1)} disabled={current >= pageCount - 1} aria-label="Next playlists" className={arrowBtn}>
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
      {/* compact fixed-size cards; scrolls sideways if the screen is too narrow */}
      <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {albums.slice(start, start + CARD_COUNT).map((album, i) => (
          // colour follows the playlist's overall position, so it doesn't change between pages
          <PlaylistCard key={album._id} album={album} color={PLAYLIST_COLORS[(start + i) % PLAYLIST_COLORS.length]} />
        ))}
      </div>
    </section>
  );
};

export default PlaylistCards;
