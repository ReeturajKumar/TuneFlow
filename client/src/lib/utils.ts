import { Album, Song } from "@/types";
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// scrollable without a visible scrollbar
export const noScrollbar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

// the album list endpoint returns song ids, the album page returns full songs
export const albumSongIds = (album: Album) =>
  (album.songs as unknown as (string | Song)[]).map((s) => (typeof s === "string" ? s : s._id));
