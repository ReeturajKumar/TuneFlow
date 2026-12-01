import { usePlayerStore } from "@/stores/usePlayerStore";
import { useEffect, useRef } from "react";
import { axiosInstance } from "@/lib/axios";

const AudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const prevSongUrlRef = useRef<string | null>(null);
  const countedSongIdRef = useRef<string | null>(null);

  const { currentSong, isPlaying, playNext, volume, muted, restartKey } = usePlayerStore();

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

  // Count one listen per song start (pause/resume of the same song doesn't count again)
  useEffect(() => {
    if (!isPlaying || !currentSong || countedSongIdRef.current === currentSong._id) return;
    countedSongIdRef.current = currentSong._id;
    axiosInstance.post(`/songs/${currentSong._id}/play`).catch(() => {
      // listen counts are best-effort; never interrupt playback
    });
  }, [isPlaying, currentSong]);

  // Handle song end event
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // repeat one: play the same song again; otherwise move on
    const handleEnded = () => {
      if (usePlayerStore.getState().repeat === "one") usePlayerStore.getState().restart();
      else playNext();
    };
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("ended", handleEnded);
    };
  }, [playNext]);

  // Apply volume/mute from the store (also sets the right level on first load)
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = muted ? 0 : volume / 100;
  }, [volume, muted]);

  // Restart requests (repeat one, "previous" mid-song): back to 0:00 and play
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || restartKey === 0) return;
    audio.currentTime = 0;
    audio.play().catch(() => usePlayerStore.setState({ isPlaying: false }));
  }, [restartKey]);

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
