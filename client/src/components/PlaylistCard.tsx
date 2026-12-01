import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Pause, Play } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "@/lib/axios";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { Album, Song } from "@/types";
import { cn } from "@/lib/utils";

// /albums returns song ids, /albums/:id returns full songs
const songId = (s: Song | string) => (typeof s === "string" ? s : s._id);

// shared by Home, Library and Search; className overrides the default fixed width
const PlaylistCard = ({ album, color, className }: { album: Album; color: string; className?: string }) => {
  const { currentSong, isPlaying, playAlbum, tooglePlay } = usePlayerStore();
  const [loading, setLoading] = useState(false);

  const ids = (album.songs as (Song | string)[]).map(songId);
  const isThisPlaying = !!currentSong && ids.includes(currentSong._id);

  const handlePlay = async (e: React.MouseEvent) => {
    e.preventDefault(); // the card itself links to the album page
    if (isThisPlaying) return tooglePlay();
    setLoading(true);
    try {
      const res = await axiosInstance.get<Album>(`/albums/${album._id}`);
      if (res.data.songs.length === 0) return void toast("This playlist is empty");
      playAlbum(res.data.songs, 0);
    } catch {
      toast.error("Couldn't load this playlist");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Link
      to={`/albums/${album._id}`}
      className={cn("flex w-36 shrink-0 snap-start flex-col overflow-hidden rounded-3xl sm:w-40", className)}
    >
      {/* cover fills the card's top edge to edge; only the strip below is colored,
          so no colored rim shows around the image */}
      <img src={album.imageUrl} alt={album.title} className="aspect-square w-full object-cover" />

      <div className="flex items-center gap-2 px-2.5 py-2.5" style={{ backgroundColor: color }}>
        <button
          type="button"
          onClick={handlePlay}
          aria-label={isThisPlaying && isPlaying ? `Pause ${album.title}` : `Play ${album.title}`}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-black"
        >
          {loading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : isThisPlaying && isPlaying ? (
            <Pause className="size-3.5 fill-current" />
          ) : (
            <Play className="ml-0.5 size-3.5 fill-current" />
          )}
        </button>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-bold leading-tight text-white">{album.title}</p>
          <p className="truncate text-[11px] text-white/80">{album.artist}</p>
        </div>
      </div>
    </Link>
  );
};

export default PlaylistCard;
