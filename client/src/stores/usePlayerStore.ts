import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Song } from "@/types";
import { useChatStore } from "./useChatStore";

const emitActivity = (activity: string) => {
  const socket = useChatStore.getState().socket;
  if (socket.connected) socket.emit("update_activity", { activity });
};

export type RepeatMode = "off" | "all" | "one";

interface PlayerStore {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  currentIndex: number;
  recentSongs: Song[];
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number; // 0-100
  muted: boolean;
  // bumped to make the audio element jump back to 0:00 and play
  restartKey: number;

  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  restart: () => void;

  addRecent: (song: Song) => void;
  initialQueue: (songs: Song[]) => void;
  playAlbum: (songs: Song[], startIndex?: number) => void;
  setCurrentSong: (song: Song | null) => void;
  tooglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
}

export const usePlayerStore = create<PlayerStore>()(persist((set, get) => ({
  currentSong: null,
  isPlaying: false,
  queue: [],
  currentIndex: -1,
  recentSongs: [],
  shuffle: false,
  repeat: "off",
  volume: 75,
  muted: false,
  restartKey: 0,

  toggleShuffle: () => set({ shuffle: !get().shuffle }),
  // off -> repeat all -> repeat one -> off
  cycleRepeat: () => set({ repeat: get().repeat === "off" ? "all" : get().repeat === "all" ? "one" : "off" }),
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(100, volume)), muted: volume === 0 }),
  toggleMute: () => {
    const { muted, volume } = get();
    // unmuting at 0 would stay silent, so bring it back to a sensible level
    set(muted || volume === 0 ? { muted: false, volume: volume || 50 } : { muted: true });
  },
  restart: () => set({ restartKey: get().restartKey + 1, isPlaying: true }),

  // newest first, no duplicates, capped at 20
  addRecent: (song) => {
    set({ recentSongs: [song, ...get().recentSongs.filter((s) => s._id !== song._id)].slice(0, 20) });
  },

  initialQueue: (songs: Song[]) => {
    set({
      queue: songs,
      currentSong: get().currentSong || songs[0],
      currentIndex: get().currentIndex === -1 ? 0 : get().currentIndex,
    });
  },

  playAlbum: (songs: Song[], startIndex = 0) => {
    if (songs.length === 0) return;

    const song = songs[startIndex];
    emitActivity(`Playing ${song.title} by ${song.artist}`);


    set({
      queue: songs,
      currentSong: song,
      currentIndex: startIndex,
      isPlaying: true,
    });
  },
  setCurrentSong: (song: Song | null) => {
    if (!song) return;


    emitActivity(`Playing ${song.title} by ${song.artist}`);


    const songIndex = get().queue.findIndex((s) => s._id === song._id);
    set({
      currentSong: song,
      currentIndex: songIndex !== -1 ? songIndex : get().currentIndex,
      isPlaying: true,
    });
  },
  tooglePlay: () => {
    const willStartPlaying = !get().isPlaying;

    const currentSong = get().currentSong;
    emitActivity(willStartPlaying && currentSong ? `Playing ${currentSong.title} by ${currentSong.artist}` : "Idle");

    set({
      isPlaying: willStartPlaying,
    });
  },
  playNext: () => {
    const { currentIndex, queue, shuffle, repeat, currentSong } = get();
    if (queue.length === 0) return;

    let nextIndex = currentIndex + 1;
    if (shuffle && queue.length > 1) {
      // random song, never the one that's playing
      do {
        nextIndex = Math.floor(Math.random() * queue.length);
      } while (nextIndex === currentIndex);
    }

    if (nextIndex >= queue.length) {
      if (repeat !== "all") {
        set({ isPlaying: false });
        emitActivity("Idle");
        return;
      }
      nextIndex = 0; // repeat all: wrap around
    }

    const nextSong = queue[nextIndex];
    emitActivity(`Playing ${nextSong.title} by ${nextSong.artist}`);

    // same song again (e.g. a one-song queue on repeat all): restart it
    if (nextSong._id === currentSong?._id) {
      set({ currentIndex: nextIndex });
      get().restart();
      return;
    }

    set({
      currentSong: nextSong,
      currentIndex: nextIndex,
      isPlaying: true,
    });
  },
  playPrevious: () => {
    const { currentIndex, queue } = get();
    const previousIndex = currentIndex - 1;

    if (previousIndex >= 0) {
      const previousSong = queue[previousIndex];

      emitActivity(`Playing ${previousSong.title} by ${previousSong.artist}`);


      set({
        currentSong: previousSong,
        currentIndex: previousIndex,
        isPlaying: true,
      });
    } else {
      set({
        isPlaying: false,
      });
      emitActivity("Idle");
    }
  },
}), {
  name: "tuneflow-player",
  // history and player preferences survive a reload; playback itself starts fresh
  partialize: (state) => ({
    recentSongs: state.recentSongs,
    shuffle: state.shuffle,
    repeat: state.repeat,
    volume: state.volume,
    muted: state.muted,
  }),
}));
