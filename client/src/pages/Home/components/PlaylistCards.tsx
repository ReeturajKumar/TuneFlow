import { useMusicStore } from "@/stores/useMusicStore";
import PlaylistCard from "@/components/PlaylistCard";
import { PLAYLIST_COLORS } from "@/lib/playlistColors";

const CARD_COUNT = 5;

const PlaylistCards = () => {
  // albums are loaded once by the sidebar (LeftLayout), which is always mounted
  const { albums, isLoading } = useMusicStore();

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

  return (
    <section className="mb-8" aria-label="Your playlists">
      {/* compact fixed-size cards; scrolls sideways if the screen is too narrow */}
      <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {albums.slice(0, CARD_COUNT).map((album, i) => (
          <PlaylistCard key={album._id} album={album} color={PLAYLIST_COLORS[i % PLAYLIST_COLORS.length]} />
        ))}
      </div>
    </section>
  );
};

export default PlaylistCards;
