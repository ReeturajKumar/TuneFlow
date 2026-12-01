import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Upload } from "lucide-react";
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
import { useMusicStore } from "@/stores/useMusicStore";
import { useFileDrop } from "@/lib/useFileDrop";
import { Album } from "@/types";

const maxYear = new Date().getFullYear() + 1;

const EditAlbumDialog = ({ album }: { album: Album }) => {
  const { updateAlbum } = useMusicStore();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(album.title);
  const [artist, setArtist] = useState(album.artist);
  const [releaseYear, setReleaseYear] = useState(String(album.releaseYear));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isDragging, dropProps } = useFileDrop(setImageFile);

  // preview the newly picked cover, otherwise the current one
  const previewUrl = useMemo(() => (imageFile ? URL.createObjectURL(imageFile) : album.imageUrl), [imageFile, album.imageUrl]);
  useEffect(() => {
    if (!imageFile) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile, previewUrl]);

  // start from the album's latest values every time the dialog opens
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setTitle(album.title);
      setArtist(album.artist);
      setReleaseYear(String(album.releaseYear));
      setImageFile(null);
    }
    setOpen(next);
  };

  const year = Number(releaseYear);
  const valid = title.trim() && artist.trim() && Number.isInteger(year) && year >= 1900 && year <= maxYear;

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    const data = new FormData();
    data.append("title", title.trim());
    data.append("artist", artist.trim());
    data.append("releaseYear", String(year));
    if (imageFile) data.append("imageFile", imageFile);
    const ok = await updateAlbum(album._id, data);
    setSaving(false);
    if (ok) setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Edit ${album.title}`}
          title="Edit album"
          className="text-zinc-400 hover:bg-zinc-700/50 hover:text-white"
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[80vh] overflow-auto border-zinc-700 bg-zinc-900">
        <DialogHeader>
          <DialogTitle>Edit Album</DialogTitle>
          <DialogDescription>Update the album's details or replace its cover.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
          />

          {/* cover preview; click to replace */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            {...dropProps}
            className={`group relative mx-auto block size-36 overflow-hidden rounded-lg border-2 transition-colors ${
              isDragging ? "border-[#6c63ff]" : "border-zinc-700"
            }`}
            aria-label="Change album cover"
          >
            <img src={previewUrl} alt="" className="size-full object-cover" />
            <span className={`absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/60 text-xs text-white transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${isDragging ? "opacity-100" : "opacity-0"}`}>
              <Upload className="size-5" />
              {isDragging ? "Drop image" : "Change cover"}
            </span>
          </button>
          {imageFile && <p className="truncate text-center text-xs text-zinc-400">New cover: {imageFile.name}</p>}

          <div className="space-y-2">
            <label htmlFor={`title-${album._id}`} className="text-sm font-medium">Album Title</label>
            <Input
              id={`title-${album._id}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border-zinc-700 bg-zinc-800"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={`artist-${album._id}`} className="text-sm font-medium">Artist</label>
            <Input
              id={`artist-${album._id}`}
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="border-zinc-700 bg-zinc-800"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={`year-${album._id}`} className="text-sm font-medium">Release Year</label>
            <Input
              id={`year-${album._id}`}
              type="number"
              min={1900}
              max={maxYear}
              value={releaseYear}
              onChange={(e) => setReleaseYear(e.target.value)}
              className="border-zinc-700 bg-zinc-800"
            />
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

export default EditAlbumDialog;
