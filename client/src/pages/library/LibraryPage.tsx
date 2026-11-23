import { useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import AlbumGrid from "@/components/AlbumGrid";
import SectionGridSkelton from "@/pages/Home/components/SectionGridSkelton";
import { useMusicStore } from "@/stores/useMusicStore";

const LibraryPage = () => {
  const { albums, fetchAlbums, isLoading } = useMusicStore();

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  return (
    <main className="h-full overflow-hidden rounded-md bg-gradient-to-b from-zinc-800 to-zinc-900">
      <ScrollArea className="h-[calc(100vh-180px)]">
        <div className="p-6 sm:p-8">
          <h1 className="mb-6 text-3xl font-bold">Your Library</h1>
          {isLoading && albums.length === 0 ? (
            <SectionGridSkelton />
          ) : albums.length > 0 ? (
            <AlbumGrid albums={albums} />
          ) : (
            <p className="text-zinc-400">No albums yet.</p>
          )}
        </div>
      </ScrollArea>
    </main>
  );
};

export default LibraryPage;
