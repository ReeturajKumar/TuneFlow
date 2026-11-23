import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Song } from "@/types";
import { useChatStore } from "./useChatStore";

const emitActivity = (activity: string) => {
  const socket = useChatStore.getState().socket;
  if (socket.connected) socket.emit("update_activity", { activity });
};

interface PlayerStore {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  currentIndex: number;
  recentSongs: Song[];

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
    const { currentIndex, queue } = get();
    const nextIndex = currentIndex + 1;

    if (nextIndex < queue.length) {
      const nextSong = queue[nextIndex];

      emitActivity(`Playing ${nextSong.title} by ${nextSong.artist}`);

      set({
        currentSong: nextSong,
        currentIndex: nextIndex,
        isPlaying: true,
      });
    } else {
      set({
        isPlaying: false,
      });
      emitActivity("Idle");
    }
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
  // only history survives a reload; playback state starts fresh
  partialize: (state) => ({ recentSongs: state.recentSongs }),
}));
