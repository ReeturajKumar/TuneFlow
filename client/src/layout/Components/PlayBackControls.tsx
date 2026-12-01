import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ListMusic, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import Equalizer from "@/components/Equalizer";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { cn } from "@/lib/utils";

const formatTime = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// small round icon button; `active` shows purple with a dot underneath
const IconButton = ({
  label,
  active,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={cn(
      "relative flex size-8 items-center justify-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-30",
      active ? "text-[#8b84ff]" : "text-zinc-400 hover:text-white",
      className
    )}
    {...props}
  >
    {children}
    {active && <span className="absolute bottom-0 size-1 rounded-full bg-current" aria-hidden="true" />}
  </button>
);

// "Up next" panel: the whole queue, current song highlighted; click a song to play it
const QueuePanel = ({ onClose }: { onClose: () => void }) => {
  const { queue, currentSong, isPlaying, setCurrentSong } = usePlayerStore();
  const panelRef = useRef<HTMLDivElement>(null);

  // close on outside click or Escape
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element;
      if (!panelRef.current?.contains(target) && !target.closest("[data-queue-toggle]")) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Up next"
      className="absolute bottom-full right-0 mb-2 w-80 overflow-hidden rounded-2xl bg-zinc-900 shadow-2xl ring-1 ring-zinc-800"
    >
      <p className="border-b border-zinc-800 px-4 py-3 text-sm font-semibold">Up next</p>
      {queue.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs text-zinc-500">Your queue is empty.</p>
      ) : (
        <ul className="max-h-80 overflow-y-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {queue.map((song, i) => {
            const isCurrent = song._id === currentSong?._id;
            return (
              <li key={`${song._id}-${i}`}>
                <button
                  type="button"
                  onClick={() => setCurrentSong(song)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left",
                    isCurrent ? "bg-[#6c63ff]/15" : "hover:bg-zinc-800/70"
                  )}
                >
                  <img src={song.imageUrl} alt="" className="size-9 shrink-0 rounded-md object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm", isCurrent ? "font-semibold text-[#a79fff]" : "text-zinc-100")}>
                      {song.title}
                    </span>
                    <span className="block truncate text-xs text-zinc-500">{song.artist}</span>
                  </span>
                  {isCurrent && isPlaying && <Equalizer className="shrink-0 text-[#8b84ff]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const PlaybackControls = () => {
  const {
    currentSong,
    isPlaying,
    tooglePlay,
    playNext,
    playPrevious,
    restart,
    shuffle,
    toggleShuffle,
    repeat,
    cycleRepeat,
    volume,
    muted,
    setVolume,
    toggleMute,
  } = usePlayerStore();

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queueOpen, setQueueOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // follow the shared <audio> element rendered by AudioPlayer
  useEffect(() => {
    const audio = document.querySelector("audio");
    audioRef.current = audio;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    updateDuration();
    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
    };
  }, [currentSong]);

  const handleSeek = (value: number[]) => {
    if (audioRef.current) audioRef.current.currentTime = value[0];
    setCurrentTime(value[0]);
  };

  // standard player behaviour: past 3s, "previous" restarts the song
  const handlePrevious = () => {
    if ((audioRef.current?.currentTime ?? 0) > 3) restart();
    else playPrevious();
  };

  const effectiveVolume = muted ? 0 : volume;
  const VolumeIcon = effectiveVolume === 0 ? VolumeX : effectiveVolume < 50 ? Volume1 : Volume2;
  const progress = duration ? (currentTime / duration) * 100 : 0;
  const repeatLabel = repeat === "off" ? "Repeat: off" : repeat === "all" ? "Repeat: all" : "Repeat: one";

  return (
    <footer className="px-2 pb-2">
      <div className="relative flex h-[68px] items-center gap-3 rounded-2xl bg-zinc-900 px-3 ring-1 ring-zinc-800 sm:gap-4">
        {/* thin progress line on small screens, where the seek bar is hidden */}
        <div className="absolute inset-x-3 top-0 h-0.5 overflow-hidden rounded-full bg-zinc-800 sm:hidden" aria-hidden="true">
          <div className="h-full bg-[#6c63ff]" style={{ width: `${progress}%` }} />
        </div>

        {/* now playing */}
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:w-[28%] sm:flex-none">
          {currentSong ? (
            <>
              <img src={currentSong.imageUrl} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{currentSong.title}</p>
                  {isPlaying && <Equalizer className="h-3 shrink-0 text-[#8b84ff]" />}
                </div>
                <Link
                  to={`/search?q=${encodeURIComponent(currentSong.artist.split(",")[0].trim())}`}
                  className="block truncate text-xs text-zinc-400 hover:text-white hover:underline"
                >
                  {currentSong.artist}
                </Link>
              </div>
            </>
          ) : (
            <p className="text-xs text-zinc-500">Pick a song to start listening</p>
          )}
        </div>

        {/* controls + seek bar */}
        <div className="hidden flex-1 flex-col items-center gap-1 sm:flex">
          <div className="flex items-center gap-3">
            <IconButton label={shuffle ? "Shuffle: on" : "Shuffle: off"} active={shuffle} onClick={toggleShuffle}>
              <Shuffle className="size-4" />
            </IconButton>
            <IconButton label="Previous" onClick={handlePrevious} disabled={!currentSong}>
              <SkipBack className="size-4 fill-current" />
            </IconButton>
            <button
              type="button"
              onClick={tooglePlay}
              disabled={!currentSong}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex size-9 items-center justify-center rounded-full bg-white text-black transition-transform active:scale-95 disabled:opacity-40"
            >
              {isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="ml-0.5 size-4 fill-current" />}
            </button>
            <IconButton label="Next" onClick={playNext} disabled={!currentSong}>
              <SkipForward className="size-4 fill-current" />
            </IconButton>
            <IconButton label={repeatLabel} active={repeat !== "off"} onClick={cycleRepeat}>
              {repeat === "one" ? <Repeat1 className="size-4" /> : <Repeat className="size-4" />}
            </IconButton>
          </div>

          <div className="flex w-full max-w-[520px] items-center gap-2">
            <span className="w-9 text-right text-[10px] tabular-nums text-zinc-500">{formatTime(currentTime)}</span>
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={1}
              onValueChange={handleSeek}
              disabled={!currentSong}
              aria-label="Seek"
              className="w-full cursor-pointer"
            />
            <span className="w-9 text-[10px] tabular-nums text-zinc-500">{formatTime(duration)}</span>
          </div>
        </div>

        {/* mobile: just play/pause and next */}
        <div className="flex items-center gap-1 sm:hidden">
          <button
            type="button"
            onClick={tooglePlay}
            disabled={!currentSong}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex size-9 items-center justify-center rounded-full bg-white text-black disabled:opacity-40"
          >
            {isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="ml-0.5 size-4 fill-current" />}
          </button>
          <IconButton label="Next" onClick={playNext} disabled={!currentSong}>
            <SkipForward className="size-4 fill-current" />
          </IconButton>
        </div>

        {/* queue + volume */}
        <div className="relative hidden w-[28%] items-center justify-end gap-2 sm:flex">
          <IconButton
            label="Queue"
            active={queueOpen}
            onClick={() => setQueueOpen((v) => !v)}
            aria-expanded={queueOpen}
            data-queue-toggle
          >
            <ListMusic className="size-4" />
          </IconButton>
          {queueOpen && <QueuePanel onClose={() => setQueueOpen(false)} />}

          <IconButton label={effectiveVolume === 0 ? "Unmute" : "Mute"} onClick={toggleMute}>
            <VolumeIcon className="size-4" />
          </IconButton>
          <Slider
            value={[effectiveVolume]}
            max={100}
            step={1}
            onValueChange={(v) => setVolume(v[0])}
            aria-label="Volume"
            className="w-24 cursor-pointer"
          />
        </div>
      </div>
    </footer>
  );
};
