import { useEffect } from "react";
import { Headphones, ListMusic, Mic2, Music } from "lucide-react";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMusicStore } from "@/stores/useMusicStore";
import AddSingerDialog from "./AddSingerDialog";

const SingersTabContent = () => {
  const { singers, singersLoading, fetchSingers } = useMusicStore();

  useEffect(() => {
    fetchSingers();
  }, [fetchSingers]);

  return (
    <div className="border-zinc-700/50 bg-zinc-800/50">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mic2 className="size-5 text-violet-500" />
              Singers
            </CardTitle>
            <CardDescription>Manage singers and see how their music is doing</CardDescription>
          </div>
          <AddSingerDialog />
        </div>
      </CardHeader>

      <CardContent>
        {singersLoading && singers.length === 0 ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-md bg-zinc-800" />
            ))}
          </div>
        ) : singers.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-400">No singers yet. Add your first one.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-zinc-800/50">
                <TableHead className="w-[60px]"></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Songs</TableHead>
                <TableHead>Playlists</TableHead>
                <TableHead>Total Listens</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {singers.map((singer) => (
                <TableRow key={singer._id} className="hover:bg-zinc-800/50">
                  <TableCell>
                    <img src={singer.imageUrl} alt={singer.name} className="size-10 rounded-full object-cover" />
                  </TableCell>
                  <TableCell className="font-medium">{singer.name}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <Music className="h-4 w-4" />
                      {singer.songCount}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <ListMusic className="h-4 w-4" />
                      {singer.playlistCount}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <Headphones className="h-4 w-4" />
                      {singer.totalPlays.toLocaleString()}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </div>
  );
};

export default SingersTabContent;
