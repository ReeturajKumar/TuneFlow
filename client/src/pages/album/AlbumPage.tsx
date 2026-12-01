import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMusicStore } from "@/stores/useMusicStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { Clock, Pause, Play } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";


const formateDuration = (duration: number) => {
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
};

const AlbumPage = () => {
  const { albumId } = useParams();
  const { fetchAlbumById, currentAlbum, isLoading } = useMusicStore();
  const { currentSong, isPlaying, playAlbum, tooglePlay } = usePlayerStore();

  useEffect(() => {
    if (albumId) fetchAlbumById(albumId);
  }, [fetchAlbumById, albumId]);

  if (isLoading) return null;

  const handlePlayAlbum = () => {
    if (!currentAlbum) return;

    const iscurrentAlbumPlaying = currentAlbum?.songs.some(
      (song) => song._id === currentSong?._id
    );
    if (iscurrentAlbumPlaying) tooglePlay();
    else {
      playAlbum(currentAlbum?.songs, 0);
    }
  };

  const handlePlaySong = (index: number) => {
    if (!currentAlbum) return;
    playAlbum(currentAlbum?.songs, index);
  };

  return (
    <div className="h-full">
      <ScrollArea className="h-full rounded-md">
        {/* Main content */}
        <div className="relative min-h-full">
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#5038a0]/80 via-zinc-900/80 to-zinc-900 pointer-events-none"
            aria-hidden="true"
          />

          {/* Content */}
          <div className="relative z-10">
            {/* Title and image */}
            <div className="flex flex-col gap-4 p-4 pb-6 sm:flex-row sm:gap-6 sm:p-6 sm:pb-8">
              <img
                src={currentAlbum?.imageUrl}
                alt={currentAlbum?.title}
                className="mx-auto size-40 rounded object-cover shadow-xl sm:mx-0 sm:size-52 lg:size-60"
              />
              <div className="flex flex-col justify-end mt-4 sm:mt-0">
                <p className="text-sm font-medium text-white">Album</p>
                <h1 className="my-2 break-words text-2xl font-bold text-white sm:my-4 sm:text-4xl lg:text-6xl">
                  {currentAlbum?.title}
                </h1>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-100">
                  <span className="font-medium text-white">
                    {currentAlbum?.artist}
                  </span>
                  <span>◦ {currentAlbum?.songs.length} songs</span>
                  <span>◦ {currentAlbum?.releaseYear}</span>
                </div>
              </div>
            </div>

            {/* Play Album Button */}
            <div className="px-6 pb-4 flex items-center justify-center sm:justify-start gap-6">
              <Button
                onClick={handlePlayAlbum}
                size="icon"
                className="w-14 h-14 rounded-full bg-gradient-to-b from-[#6c63ff] via-[#2c2b8e] to-[#2c2b8e] hover:scale-105 transition-transform shadow-lg hover:shadow-xl"
              >
                {isPlaying && currentAlbum?.songs.some((song) => song._id === currentSong?._id) ? (
                  <Pause className="h-7 w-7 text-white" />
                ) : (
                  <Play className="h-7 w-7 text-white" />
                )}
              </Button>
            </div>

            {/* List of Songs */}
            <div className="bg-black/20 backdrop-blur-sm">
              {/* Song List Header */}
              <div className="grid grid-cols-[20px_1fr_auto] gap-3 border-b border-white/5 px-4 py-2 text-xs text-zinc-400 sm:grid-cols-[20px_4fr_2fr_1fr] sm:gap-4 sm:px-6 sm:text-sm">
                <div>#</div>
                <div>Title</div>
                <div className="hidden sm:block">Released Date</div>
                <div>
                  <Clock className="w-4 h-4" />
                </div>
              </div>

              {/* List of songs */}
              <div className="px-2 sm:px-6">
                <div className="space-y-1 py-3 sm:space-y-2 sm:py-4">
                  {currentAlbum?.songs.map((song, index) => {
                    const isCurrentSong = currentSong?._id === song._id;
                    return (
                      <div
                        key={song._id}
                        onClick={() => handlePlaySong(index)}
                        className={`group grid cursor-pointer grid-cols-[20px_1fr_auto] gap-3 rounded-md px-2 py-2 text-xs text-zinc-400 hover:bg-white/5 sm:grid-cols-[20px_4fr_2fr_1fr] sm:gap-4 sm:px-4 sm:text-sm`}
                      >
                        <div className="flex items-center justify-center text-center">
                          {isCurrentSong && isPlaying ? (
                            <div className="size-4 bg-gradient-to-b from-[#6c63ff] via-[#2c2b8e] to-[#2c2b8e] bg-clip-text text-transparent">
                              ♫
                            </div>
                          ) : (
                            <span className="group-hover:hidden">{index + 1}</span>
                          )}
                          {!isCurrentSong && (
                            <Play className="size-4 hidden group-hover:block" />
                          )}
                        </div>

                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={song.imageUrl}
                            alt={`Cover art for ${song.title}`}
                            className="size-8 shrink-0 rounded-md object-cover sm:size-10"
                          />

                          <div className="min-w-0">
                            <div className="truncate font-medium text-white">{song.title}</div>
                            <div className="truncate text-xs text-zinc-400 sm:text-sm">{song.artist}</div>
                          </div>
                        </div>

                        <div className="hidden items-center text-xs sm:flex sm:text-sm">{song.createdAt.split("T")[0]}</div>
                        <div className="flex items-center text-xs sm:text-sm">{formateDuration(song.duration)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default AlbumPage;


