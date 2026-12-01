import PlaylistCard from "@/components/PlaylistCard";
import { PLAYLIST_COLORS } from "@/lib/playlistColors";
import { useMusicStore } from "@/stores/useMusicStore";
import { Album } from "@/types";

// same cards as Home's playlists, laid out as a grid; each album keeps the color
// it has on Home (based on its position in the library)
const AlbumGrid = ({ albums }: { albums: Album[] }) => {
  const library = useMusicStore((s) => s.albums);
  const colorFor = (album: Album, i: number) => {
    const idx = library.findIndex((a) => a._id === album._id);
    return PLAYLIST_COLORS[(idx === -1 ? i : idx) % PLAYLIST_COLORS.length];
  };

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(144px,1fr))] gap-3">
      {albums.map((album, i) => (
        <PlaylistCard key={album._id} album={album} color={colorFor(album, i)} className="w-full sm:w-full" />
      ))}
    </div>
  );
};

export default AlbumGrid;
