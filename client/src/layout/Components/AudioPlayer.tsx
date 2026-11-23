import { usePlayerStore } from "@/stores/usePlayerStore";
import { useEffect, useRef } from "react";

const AudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const prevSongUrlRef = useRef<string | null>(null);

  const { currentSong, isPlaying, playNext } = usePlayerStore();

  // Handle play/pause based on isPlaying state
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => usePlayerStore.setState({ isPlaying: false }));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Record history only for songs that actually play
  useEffect(() => {
    if (isPlaying && currentSong) usePlayerStore.getState().addRecent(currentSong);
  }, [isPlaying, currentSong]);

  // Handle song end event
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => playNext();
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("ended", handleEnded);
    };
  }, [playNext]);

  // Handle song change
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    const isSongChanged = prevSongUrlRef.current !== currentSong.audioUrl;

    if (isSongChanged) {
      audio.src = currentSong.audioUrl;
      audio.currentTime = 0;
      prevSongUrlRef.current = currentSong.audioUrl;

      if (isPlaying) {
        audio.play().catch(() => usePlayerStore.setState({ isPlaying: false }));
      }
    }
  }, [currentSong, isPlaying]);

  return <audio ref={audioRef} />;
};

export default AudioPlayer;
