import { History } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import SectionGrid from "@/pages/Home/components/SectionGrid";
import { usePlayerStore } from "@/stores/usePlayerStore";

const RecentPage = () => {
  const { recentSongs } = usePlayerStore();

  return (
    <main className="h-full overflow-hidden rounded-md bg-gradient-to-b from-zinc-800 to-zinc-900">
      <ScrollArea className="h-[calc(100vh-180px)]">
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h1 className="text-3xl font-bold">Recently Played</h1>
            {recentSongs.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-zinc-400 hover:text-white"
                onClick={() => usePlayerStore.setState({ recentSongs: [] })}
              >
                Clear
              </Button>
            )}
          </div>

          {recentSongs.length > 0 ? (
            // title is empty: the page heading already names this list
            <SectionGrid title="" songs={recentSongs} isLoading={false} />
          ) : (
            <div className="flex flex-col items-center gap-3 py-16 text-center text-zinc-400">
              <History className="size-10 text-[#6c63ff]" />
              <p>Songs you play will show up here.</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </main>
  );
};

export default RecentPage;
