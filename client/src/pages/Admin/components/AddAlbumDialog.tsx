import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Plus } from "lucide-react";
import toast from "react-hot-toast";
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
import { axiosInstance } from "@/lib/axios";
import { cn, noScrollbar } from "@/lib/utils";
import { useFileDrop } from "@/lib/useFileDrop";
import { useMusicStore } from "@/stores/useMusicStore";
import MultiPicker from "./MultiPicker";

const MAX_YEAR = new Date().getFullYear() + 1;

const AddAlbumDialog = () => {
  const { fetchAlbums, fetchStats, singers, fetchSingers } = useMusicStore();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [artists, setArtists] = useState<string[]>([]);
  const [cover, setCover] = useState<File | null>(null);
  const { isDragging, dropProps } = useFileDrop(setCover);

  const coverUrl = useMemo(() => (cover ? URL.createObjectURL(cover) : null), [cover]);
  useEffect(() => {
    if (!coverUrl) return;
    return () => URL.revokeObjectURL(coverUrl);
  }, [coverUrl]);

  const toggleArtist = (name: string) =>
    setArtists((cur) => (cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name]));

  // fresh form (and an up-to-date singer list) every time the dialog opens
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setTitle("");
      setYear("");
      setArtists([]);
      setCover(null);
      fetchSingers({ silent: true });
    }
    setOpen(next);
  };

  const yearNum = Number(year);
  const yearValid = Number.isInteger(yearNum) && yearNum >= 1900 && yearNum <= MAX_YEAR;
  const valid = cover !== null && title.trim() !== "" && artists.length > 0 && yearValid;

  const handleSubmit = async () => {
    if (!valid || !cover) return;
    setSaving(true);
    try {
      const data = new FormData();
      data.append("title", title.trim());
      // same "A, B" format the singer stats split on
      data.append("artist", artists.join(", "));
      data.append("releaseYear", String(yearNum));
      data.append("imageFile", cover);
      await axiosInstance.post("/admin/albums", data);

      toast.success("Album created");
      setOpen(false);
      fetchAlbums();
      fetchStats();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      toast.error(err.response?.data?.message || err.message || "Could not create album");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-emerald-500 text-black hover:bg-emerald-600">
          <Plus className="mr-2 h-4 w-4" />
          Add Album
        </Button>
      </DialogTrigger>

      <DialogContent className={cn("max-h-[90dvh] max-w-5xl overflow-y-auto border-zinc-700 bg-zinc-900", noScrollbar)}>
        <DialogHeader>
          <DialogTitle>Add New Album</DialogTitle>
          <DialogDescription>Upload a cover, name the album and pick its artists.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-[280px_1fr]">
          {/* cover: click or drag & drop, with preview */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={(e) => setCover(e.target.files?.[0] ?? null)}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            {...dropProps}
            aria-label={cover ? "Change album cover" : "Upload album cover"}
            className={cn(
              "relative mx-auto flex aspect-square w-full max-w-[180px] items-center md:max-w-[280px] justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors",
              isDragging ? "border-[#6c63ff] bg-[#6c63ff]/10" : "border-zinc-700 bg-zinc-800/60"
            )}
          >
            {coverUrl ? (
              <img src={coverUrl} alt="" className="size-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-2 px-4 text-center text-sm text-zinc-400">
                <ImagePlus className="size-8" />
                {isDragging ? "Drop the cover here" : "Drag & drop or click to upload the cover"}
              </span>
            )}
          </button>

          <div className="min-w-0 space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <div className="space-y-2">
                <label htmlFor="album-title" className="text-sm font-medium">Album Title</label>
                <Input
                  id="album-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Album title"
                  className="border-zinc-700 bg-zinc-800"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="album-year" className="text-sm font-medium">Release Year</label>
                <Input
                  id="album-year"
                  type="number"
                  inputMode="numeric"
                  min={1900}
                  max={MAX_YEAR}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="Year"
                  // hide the number spinner arrows
                  className="border-zinc-700 bg-zinc-800 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </div>
            </div>

            <MultiPicker
              label="Artists"
              items={singers.map((s) => ({ id: s.name, label: s.name, imageUrl: s.imageUrl }))}
              selected={artists}
              onToggle={toggleArtist}
              searchPlaceholder="Search singers"
              emptyText="No singers yet. Add them in the Singers tab first."
              round
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={saving || !valid}>
            {saving ? "Creating..." : "Add Album"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddAlbumDialog;
