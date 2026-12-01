import { useState } from "react";
import { ListPlus } from "lucide-react";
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
import { cn, noScrollbar } from "@/lib/utils";
import { useMusicStore } from "@/stores/useMusicStore";
import MultiPicker from "./MultiPicker";

// adds every selected song to every chosen playlist (existing playlists are kept)
const AddToPlaylistsDialog = ({ songIds, onDone }: { songIds: string[]; onDone: () => void }) => {
  const { albums, addSongsToPlaylists } = useMusicStore();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [playlistIds, setPlaylistIds] = useState<string[]>([]);

  const handleOpenChange = (next: boolean) => {
    if (next) setPlaylistIds([]);
    setOpen(next);
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await addSongsToPlaylists(songIds, playlistIds);
    setSaving(false);
    if (ok) {
      setOpen(false);
      onDone();
    }
  };

  const count = songIds.length;
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-[#6c63ff] text-white hover:bg-[#5b52f0]">
          <ListPlus className="mr-2 size-4" />
          Add to playlists
        </Button>
      </DialogTrigger>
      <DialogContent className={cn("max-h-[90dvh] max-w-3xl overflow-y-auto border-zinc-700 bg-zinc-900", noScrollbar)}>
        <DialogHeader>
          <DialogTitle>Add {count} song{count === 1 ? "" : "s"} to playlists</DialogTitle>
          <DialogDescription>Pick one or more playlists. Songs already in a playlist stay there.</DialogDescription>
        </DialogHeader>

        <MultiPicker
          label="Playlists"
          items={albums.map((a) => ({
            id: a._id,
            label: a.title,
            imageUrl: a.imageUrl,
            sub: `${a.songs.length} song${a.songs.length === 1 ? "" : "s"}`,
          }))}
          selected={playlistIds}
          onToggle={(id) => setPlaylistIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))}
          searchPlaceholder="Search playlists"
          emptyText="No playlists yet. Create one in the Albums tab."
        />

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || playlistIds.length === 0}>
            {saving ? "Adding..." : "Add"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddToPlaylistsDialog;
