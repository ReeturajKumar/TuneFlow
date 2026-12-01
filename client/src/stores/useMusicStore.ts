/* eslint-disable @typescript-eslint/no-explicit-any */
import { axiosInstance } from "@/lib/axios";
import { Album, Singer, Song, Stats } from "@/types";
import { create } from "zustand";
import toast from 'react-hot-toast';

interface MusicStore {
  albums: Album[];
  songs: Song[];
  isLoading: boolean;
  error: string | null;
  currentAlbum: Album | null;
  featuredSongs: Song[];
  madeForYouSongs: Song[];
  trendingSongs: Song[];
  stats: Stats;
  singers: Singer[];
  singersLoading: boolean;
  genres: string[];

  fetchAlbums: () => Promise<void>;
  fetchAlbumById: (id: string) => Promise<void>;
  fetchFeaturedSongs: () => Promise<void>;
  fetchMadeForYouSongs: () => Promise<void>;
  fetchTrendingSongs: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchSongs: () => Promise<void>;
  fetchGenres: () => Promise<void>;
  updateSongGenre: (id: string, genre: string) => Promise<void>;
  updateSong: (id: string, data: FormData) => Promise<boolean>;
  addSongsToPlaylists: (songIds: string[], albumIds: string[]) => Promise<boolean>;
  deleteSong: (id: string) => Promise<void>;
  deleteAlbum: (id: string) => Promise<void>;
  fetchSingers: (opts?: { silent?: boolean }) => Promise<void>;
  createSinger: (data: FormData) => Promise<boolean>;
  updateSinger: (id: string, data: FormData) => Promise<boolean>;
  deleteSinger: (id: string) => Promise<void>;
  updateAlbum: (id: string, data: FormData) => Promise<boolean>;
}

export const useMusicStore = create<MusicStore>((set) => ({
  albums: [],
  songs: [],
  isLoading: false,
  error: null,
  currentAlbum: null,
  madeForYouSongs: [],
  featuredSongs: [],
  trendingSongs: [],
  genres: [],
  singers: [],
  // own flag: the shared isLoading would flash skeletons elsewhere on the page
  singersLoading: false,

  // silent: on public pages a failure just hides the singers row instead of showing a toast
  fetchSingers: async (opts) => {
    set({ singersLoading: true });
    try {
      const response = await axiosInstance.get("/singers");
      set({ singers: response.data });
    } catch (error: any) {
      if (!opts?.silent) toast.error(error.response?.data?.message || error.message);
    } finally {
      set({ singersLoading: false });
    }
  },

  // returns true on success so the dialog knows to close
  createSinger: async (data) => {
    try {
      const response = await axiosInstance.post("/admin/singers", data);
      // the list view shows counts only, so drop the per-song detail
      const singer: Singer = { ...response.data };
      delete (singer as Partial<Singer> & { songs?: unknown }).songs;
      set((state) => ({
        singers: [...state.singers, singer].sort((a, b) => a.name.localeCompare(b.name)),
      }));
      toast.success(`${singer.name} added`);
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  },

  updateSinger: async (id, data) => {
    try {
      const response = await axiosInstance.patch(`/admin/singers/${id}`, data);
      const singer: Singer = { ...response.data };
      delete (singer as Partial<Singer> & { songs?: unknown }).songs;
      set((state) => ({
        singers: state.singers
          .map((s) => (s._id === id ? singer : s))
          .sort((a, b) => a.name.localeCompare(b.name)),
      }));
      toast.success(`${singer.name} updated`);
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  },

  deleteSinger: async (id) => {
    try {
      await axiosInstance.delete(`/admin/singers/${id}`);
      set((state) => ({ singers: state.singers.filter((s) => s._id !== id) }));
      toast.success("Singer deleted");
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
    }
  },
  stats: {
    totalSongs:0,
    totalAlbums:0,
    totalUsers:0, 
    totalArtists:0
  },

  deleteSong: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await axiosInstance.delete(`/admin/songs/${id}`);
      set(state => ({
        songs: state.songs.filter(song => song._id !== id)
      }))
      toast.success("Song deleted successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      set({ isLoading: false });
    }
  },

  // returns true on success so the dialog knows to close
  updateAlbum: async (id, data) => {
    try {
      const response = await axiosInstance.patch(`/admin/albums/${id}`, data);
      const updated = response.data;
      set((state) => ({
        // keep song list (the list endpoint returns ids; the album page has full songs)
        albums: state.albums.map((a) => (a._id === id ? { ...updated, songs: a.songs } : a)),
        currentAlbum: state.currentAlbum?._id === id ? { ...updated, songs: state.currentAlbum.songs } : state.currentAlbum,
      }));
      toast.success("Album updated");
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  },

  deleteAlbum: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await axiosInstance.delete(`/admin/albums/${id}`);
      set(state => ({
        albums: state.albums.filter(album => album._id !== id),
        // server deletes the album's songs too
        songs: state.songs.filter((song) => song.albumId !== id)
      }))
      toast.success("Album deleted successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchGenres: async () => {
    try {
      const response = await axiosInstance.get("/songs/genres");
      set({ genres: response.data });
    } catch {
      // chips are optional; leave them empty on failure
    }
  },

  // full edit; playlist membership may change, so albums are refetched
  updateSong: async (id, data) => {
    try {
      const response = await axiosInstance.patch(`/admin/songs/${id}`, data);
      set((state) => ({ songs: state.songs.map((s) => (s._id === id ? response.data : s)) }));
      useMusicStore.getState().fetchAlbums();
      useMusicStore.getState().fetchGenres();
      toast.success("Song updated");
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  },

  addSongsToPlaylists: async (songIds, albumIds) => {
    try {
      await axiosInstance.post("/admin/songs/playlists", { songIds, albumIds });
      useMusicStore.getState().fetchAlbums();
      toast.success(`Added ${songIds.length} song${songIds.length === 1 ? "" : "s"} to ${albumIds.length} playlist${albumIds.length === 1 ? "" : "s"}`);
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
      return false;
    }
  },

  updateSongGenre: async (id, genre) => {
    try {
      const response = await axiosInstance.patch(`/admin/songs/${id}`, { genre });
      set((state) => ({ songs: state.songs.map((s) => (s._id === id ? response.data : s)) }));
      useMusicStore.getState().fetchGenres();
      toast.success("Genre updated");
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
    }
  },

  fetchSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get("/songs");
      set({ songs: response.data});
    } catch (error: any) {
      set({ error: error.message});
    } finally {
      set({ isLoading: false });
    }
  },

  fetchStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get("/stats");
      set({ stats: response.data});
    } catch (error: any) {
      set({ error: error.message});
    } finally {
      set({ isLoading: false });
    }
  },

  fetchAlbums: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get("/albums");
      set({ albums: response.data.albums });
    } catch (error: any) {
      set({ error: error.response?.data?.message || "Error fetching albums" });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchAlbumById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get(`/albums/${id}`);
      set({ currentAlbum: response.data});
    } catch (error: any) {
      set({ error: error.response?.data?.message || error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchFeaturedSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get("/songs/featured");
      set({ featuredSongs: response.data});
    } catch (error: any) {
      set({ error: error.response?.data?.message || error.message });
    } finally {
      set({ isLoading: false });
    }
  },
  fetchMadeForYouSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get("/songs/made-for-you");
      set({ madeForYouSongs: response.data});
    } catch (error: any) {
      set({ error: error.response?.data?.message || error.message });
    } finally {
      set({ isLoading: false });
    }
  },
  fetchTrendingSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get("/songs/trending");
      set({ trendingSongs: response.data});
    } catch (error: any) {
      set({ error: error.response?.data?.message || error.message });
    } finally {
      set({ isLoading: false });
    }
  },
}));
