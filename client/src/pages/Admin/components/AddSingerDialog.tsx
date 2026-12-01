import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Plus, Upload, UserRound } from "lucide-react";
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
import { Singer } from "@/types";

// no singer = add a new one; with a singer = edit it (photo becomes optional)
const AddSingerDialog = ({ singer }: { singer?: Singer }) => {
  const { createSinger, updateSinger } = useMusicStore();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isDragging, dropProps } = useFileDrop(setPhoto);

  const previewUrl = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  // fresh form every time the dialog opens
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setName(singer?.name ?? "");
      setPhoto(null);
    }
    setOpen(next);
  };

  const shownImage = previewUrl ?? singer?.imageUrl;
  const valid = name.trim().length > 0 && (photo !== null || !!singer);

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    const data = new FormData();
    data.append("name", name.trim());
    if (photo) data.append("imageFile", photo);
    const ok = singer ? await updateSinger(singer._id, data) : await createSinger(data);
    setSaving(false);
    if (ok) setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {singer ? (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${singer.name}`}
            title="Edit singer"
            className="text-zinc-400 hover:bg-zinc-700/50 hover:text-white"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button className="bg-emerald-500 text-black hover:bg-emerald-600">
            <Plus className="mr-2 h-4 w-4" />
            Add Singer
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-h-[80vh] overflow-auto border-zinc-700 bg-zinc-900">
        <DialogHeader>
          <DialogTitle>{singer ? "Edit Singer" : "Add New Singer"}</DialogTitle>
          <DialogDescription>
            Their songs, playlists and listens are counted automatically from songs credited to this name.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
          />

          {/* round photo picker with preview */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            {...dropProps}
            aria-label={shownImage ? "Change singer photo" : "Upload singer photo"}
            className={`group relative mx-auto flex size-32 items-center justify-center overflow-hidden rounded-full border-2 border-dashed transition-colors ${
              isDragging ? "border-[#6c63ff] bg-[#6c63ff]/10" : "border-zinc-700 bg-zinc-800"
            }`}
          >
            {shownImage ? (
              <>
                <img src={shownImage} alt="" className="size-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Upload className="size-5 text-white" />
                </span>
              </>
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs text-zinc-400">
                <UserRound className="size-8" />
                {isDragging ? "Drop photo" : "Drag & drop or click"}
              </span>
            )}
          </button>
          {photo && <p className="truncate text-center text-xs text-zinc-400">{photo.name}</p>}

          <div className="space-y-2">
            <label htmlFor="singer-name" className="text-sm font-medium">Singer Name</label>
            <Input
              id="singer-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              maxLength={80}
              placeholder="e.g. Arijit Singh"
              className="border-zinc-700 bg-zinc-800"
            />
            <p className="text-xs text-zinc-500">Use the exact spelling used in your songs' artist field.</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !valid}>
            {saving ? "Saving..." : singer ? "Save Changes" : "Add Singer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddSingerDialog;
