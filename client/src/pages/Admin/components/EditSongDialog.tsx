import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { albumSongIds, cn, noScrollbar } from "@/lib/utils";
import { useFileDrop } from "@/lib/useFileDrop";
import { useMusicStore } from "@/stores/useMusicStore";
import { Song } from "@/types";
import MultiPicker from "./MultiPicker";

const splitArtists = (artist: string) =>
  artist.split(/\s*(?:,|&)\s*/).map((a) => a.trim()).filter(Boolean);

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const EditSongDialog = ({ song }: { song: Song }) => {
  const { albums, singers, fetchSingers, updateSong } = useMusicStore();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [artists, setArtists] = useState<string[]>([]);
  const [playlistIds, setPlaylistIds] = useState<string[]>([]);
  const [cover, setCover] = useState<File | null>(null);
  const { isDragging, dropProps } = useFileDrop(setCover);

  const coverUrl = useMemo(() => (cover ? URL.createObjectURL(cover) : null), [cover]);
  useEffect(() => {
    if (!coverUrl) return;
    return () => URL.revokeObjectURL(coverUrl);
  }, [coverUrl]);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setTitle(song.title);
      setGenre(song.genre ?? "");
      setArtists(splitArtists(song.artist));
      setPlaylistIds(albums.filter((a) => albumSongIds(a).includes(song._id)).map((a) => a._id));
      setCover(null);
      fetchSingers({ silent: true });
    }
    setOpen(next);
  };

  // credited names that aren't singer profiles still show, so they can be kept or removed
  const artistItems = [
    ...singers.map((s) => ({ id: s.name, label: s.name, imageUrl: s.imageUrl })),
    ...artists
      .filter((name) => !singers.some((s) => s.name.toLowerCase() === name.toLowerCase()))
      .map((name) => ({ id: name, label: name })),
  ];
  const playlistItems = albums.map((a) => ({
    id: a._id,
    label: a.title,
    imageUrl: a.imageUrl,
    sub: `${a.songs.length} song${a.songs.length === 1 ? "" : "s"}`,
  }));

  const valid = title.trim() !== "" && artists.length > 0;

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    const data = new FormData();
    data.append("title", title.trim());
    data.append("artist", artists.join(", "));
    data.append("genre", genre.trim());
    data.append("albumIds", JSON.stringify(playlistIds));
    if (cover) data.append("imageFile", cover);
    const ok = await updateSong(song._id, data);
    setSaving(false);
    if (ok) setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Edit ${song.title}`}
          title="Edit song"
          className="text-zinc-400 hover:bg-zinc-700/50 hover:text-white"
        >
          <Pencil className="size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className={cn("max-h-[90dvh] max-w-5xl overflow-y-auto border-zinc-700 bg-zinc-900", noScrollbar)}>
        <DialogHeader>
          <DialogTitle>Edit Song</DialogTitle>
          <DialogDescription>Change the details and choose every playlist this song is in.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={(e) => setCover(e.target.files?.[0] ?? null)}
          />
          {/* current cover; click or drop to replace */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            {...dropProps}
            aria-label="Change song cover"
            className={cn(
              "group relative mx-auto aspect-square w-full max-w-[160px] self-start overflow-hidden rounded-xl md:max-w-[220px]",
              isDragging && "ring-2 ring-[#6c63ff]"
            )}
          >
            <img src={coverUrl ?? song.imageUrl} alt="" className="size-full object-cover" />
            <span
              className={cn(
                "absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/60 text-xs text-white transition-opacity",
                isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              )}
            >
              <ImagePlus className="size-6" />
              {isDragging ? "Drop to replace" : "Change cover"}
            </span>
          </button>

          <div className="min-w-0 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor={`song-title-${song._id}`} className="text-sm font-medium">Title</label>
                <Input
                  id={`song-title-${song._id}`}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Song title"
                  className="border-zinc-700 bg-zinc-800"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor={`song-genre-${song._id}`} className="text-sm font-medium">Genre</label>
                <Input
                  id={`song-genre-${song._id}`}
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  list="admin-genre-options"
                  maxLength={40}
                  placeholder="Genre"
                  className="border-zinc-700 bg-zinc-800"
                />
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <MultiPicker
                label="Artists"
                items={artistItems}
                selected={artists}
                onToggle={(id) => setArtists((cur) => toggle(cur, id))}
                searchPlaceholder="Search singers"
                emptyText="No singers yet."
                round
                listClassName="max-h-52 sm:grid-cols-2"
              />
              <MultiPicker
                label="Playlists"
                items={playlistItems}
                selected={playlistIds}
                onToggle={(id) => setPlaylistIds((cur) => toggle(cur, id))}
                searchPlaceholder="Search playlists"
                emptyText="No playlists yet."
                listClassName="max-h-52 sm:grid-cols-2"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !valid}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditSongDialog;
