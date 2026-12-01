import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMusicStore } from "@/stores/useMusicStore";
import { Calendar,Trash2 } from "lucide-react";
import { Song } from "@/types";
import EditSongDialog from "./EditSongDialog";
import AddToPlaylistsDialog from "./AddToPlaylistsDialog";

// saves on Enter or blur, only when the value actually changed
const GenreCell = ({ song }: { song: Song }) => {
  const { updateSongGenre } = useMusicStore();
  const save = (value: string) => {
    if (value.trim() !== (song.genre ?? "")) updateSongGenre(song._id, value.trim());
  };
  return (
    <input
      key={song.genre ?? ""}
      defaultValue={song.genre ?? ""}
      list="admin-genre-options"
      placeholder="Add genre"
      maxLength={40}
      aria-label={`Genre for ${song.title}`}
      onBlur={(e) => save(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className="w-32 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm text-zinc-300 placeholder:text-zinc-600 hover:border-zinc-700 focus:border-zinc-600 focus:bg-zinc-800 focus:outline-none"
    />
  );
};

const SongsTable = () => {
  const { songs, genres, isLoading, error, deleteSong, fetchGenres } = useMusicStore();
  // checked rows, for adding many songs to playlists at once
  const [checked, setChecked] = useState<string[]>([]);
  const checkedIds = checked.filter((id) => songs.some((s) => s._id === id));
  const allChecked = songs.length > 0 && checkedIds.length === songs.length;
  const toggleRow = (id: string) =>
    setChecked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  useEffect(() => {
    fetchGenres();
  }, [fetchGenres]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-zinc-400">Loading Songs</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-red-400">{error}</div>
      </div>
    );
  }
  return (
    <>
    {checkedIds.length > 0 && (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#6c63ff]/10 px-3 py-2">
        <span className="text-sm text-zinc-300">
          {checkedIds.length} song{checkedIds.length === 1 ? "" : "s"} selected
        </span>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setChecked([])} className="text-zinc-400">
            Clear
          </Button>
          <AddToPlaylistsDialog songIds={checkedIds} onDone={() => setChecked([])} />
        </div>
      </div>
    )}
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-zinc-800/50">
          <TableHead className="w-[36px]">
            <input
              type="checkbox"
              checked={allChecked}
              onChange={() => setChecked(allChecked ? [] : songs.map((s) => s._id))}
              aria-label="Select all songs"
              className="size-4 accent-[#6c63ff]"
            />
          </TableHead>
          <TableHead className="w-[50px]"></TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Artist</TableHead>
          <TableHead>Genre</TableHead>
          <TableHead>Release Date</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {songs.map((song) => (
          <TableRow key={song._id} className="hover:bg-zinc-800/50">
            <TableCell className="w-[36px]">
              <input
                type="checkbox"
                checked={checkedIds.includes(song._id)}
                onChange={() => toggleRow(song._id)}
                aria-label={`Select ${song.title}`}
                className="size-4 accent-[#6c63ff]"
              />
            </TableCell>
            <TableCell className="w-[50px]">
              <img
                src={song.imageUrl}
                alt={song.title}
                className="w-10 h-10 object-cover"
              />
            </TableCell>
            <TableCell className="font-medium">{song.title}</TableCell>
            <TableCell>{song.artist}</TableCell>
            <TableCell>
              <GenreCell song={song} />
            </TableCell>
            <TableCell>
							<span className='inline-flex items-center gap-1 text-zinc-400'>
								<Calendar className='h-4 w-4' />
								{song.createdAt.split("T")[0]}
							</span>
						</TableCell>

            <TableCell className="text-right">
              <div className="flex gap-2 justify-end">
                <EditSongDialog song={song} />
                <Button
                variant={"ghost"}
                size={"sm"}
                className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                aria-label={`Delete ${song.title}`}
                onClick={() => deleteSong(song._id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    {/* one shared suggestion list for every genre input */}
    <datalist id="admin-genre-options">
      {genres.map((g) => (
        <option key={g} value={g} />
      ))}
    </datalist>
    </>
  );
};

export default SongsTable;
