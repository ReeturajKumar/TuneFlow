import { useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import AlbumGrid from "@/components/AlbumGrid";
import SectionHeader from "@/components/SectionHeader";
import { useMusicStore } from "@/stores/useMusicStore";

const LibraryPage = () => {
  const { albums, fetchAlbums, isLoading } = useMusicStore();

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  return (
    <main className="h-full overflow-hidden">
      <ScrollArea className="h-[calc(100vh-180px)]">
        <section className="px-1 py-3" aria-labelledby="library-heading">
          <SectionHeader id="library-heading" title="Your Library" subtitle="All your playlists in one place" />
          {isLoading && albums.length === 0 ? (
            // placeholders shaped like the playlist cards
            <div className="grid grid-cols-[repeat(auto-fill,minmax(144px,1fr))] gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-52 animate-pulse rounded-3xl bg-zinc-800 sm:h-56" />
              ))}
            </div>
          ) : albums.length > 0 ? (
            <AlbumGrid albums={albums} />
          ) : (
            <p className="text-zinc-400">No albums yet.</p>
          )}
        </section>
      </ScrollArea>
    </main>
  );
};

export default LibraryPage;
