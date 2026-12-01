import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area";
import AlbumGrid from "@/components/AlbumGrid";
import SectionGrid from "@/pages/Home/components/SectionGrid";
import SectionHeader from "@/components/SectionHeader";
import { axiosInstance } from "@/lib/axios";
import { useMusicStore } from "@/stores/useMusicStore";
import { Song } from "@/types";

const SearchPage = () => {
  const { albums, fetchAlbums } = useMusicStore();
  // query lives in the URL; the navbar search box writes it
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  // debounce: wait 300ms after typing stops before calling the API
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSongs([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await axiosInstance.get<Song[]>("/songs/search", { params: { q } });
        if (!cancelled) setSongs(res.data);
      } catch {
        if (!cancelled) setSongs([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const q = query.trim().toLowerCase();
  const matchedAlbums = q
    ? albums.filter((a) => a.title.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q))
    : [];

  return (
    <main className="h-full overflow-hidden">
      <ScrollArea className="h-[calc(100vh-180px)]">
        <div className="space-y-8 px-1 py-3">
          {q && <h1 className="text-3xl font-bold">Results for “{query.trim()}”</h1>}
          {!q ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center text-zinc-400">
              <Search className="size-10 text-[#6c63ff]" />
              <p>Type in the search bar above to find songs, artists or albums.</p>
            </div>
          ) : (
            <>
              {(loading || songs.length > 0) && <SectionGrid title="Songs" subtitle="Tracks matching your search" songs={songs} isLoading={loading} />}
              {matchedAlbums.length > 0 && (
                <section aria-labelledby="search-albums-heading">
                  <SectionHeader id="search-albums-heading" title="Albums" subtitle="Playlists matching your search" />
                  <AlbumGrid albums={matchedAlbums} />
                </section>
              )}
              {!loading && songs.length === 0 && matchedAlbums.length === 0 && (
                <p className="text-zinc-400">No results for “{query.trim()}”.</p>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </main>
  );
};

export default SearchPage;
