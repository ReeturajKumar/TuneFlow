import { useMusicStore } from "@/stores/useMusicStore";
import { useEffect } from "react";
import FeaturedSection from "./components/FeaturedSection";
import PlaylistCards from "./components/PlaylistCards";
import SingerRow from "./components/SingerRow";
import { ScrollArea } from "@/components/ui/scroll-area";
import SectionGrid from "./components/SectionGrid";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { SignedIn, SignedOut, useAuth } from "@clerk/clerk-react";

const HomePage = () => {
  const {
    fetchFeaturedSongs,
    fetchMadeForYouSongs,
    fetchTrendingSongs,
    isLoading,
    madeForYouSongs,
    featuredSongs,
    trendingSongs,
  } = useMusicStore();

  const { initialQueue } = usePlayerStore();
  const { isSignedIn} = useAuth(); 

  // Fetch songs on component mount
  useEffect(() => {
    fetchFeaturedSongs();
    fetchMadeForYouSongs();
    fetchTrendingSongs();
  }, [fetchFeaturedSongs, fetchMadeForYouSongs, fetchTrendingSongs]);

  // Set up the song queue based on authentication status
  useEffect(() => {
    if (featuredSongs.length === 0) return;

    if (isSignedIn) {
      // Authenticated users: Play all songs
      if (madeForYouSongs.length > 0 && trendingSongs.length > 0) {
        const allSongs = [...madeForYouSongs, ...featuredSongs, ...trendingSongs];
        initialQueue(allSongs);
      }
    } else {
      // Unauthenticated users: Only play first 6 featured songs
      initialQueue(featuredSongs.slice(0, 6));
    }
  }, [madeForYouSongs, featuredSongs, trendingSongs, initialQueue, isSignedIn]);

  return (
    <main className="h-full overflow-hidden">
      <ScrollArea className="h-[calc(100vh-180px)]">
        <div className="px-1 py-3">

          {/* Playlists first */}
          <PlaylistCards />

          {/* Singers under the playlists */}
          <SingerRow />

          {/* Featured Section */}
          <FeaturedSection />

          <div className="space-y-10 mt-6">
            <SignedIn>
              {/* Made For You Section */}
              <SectionGrid title="Made For You" subtitle="Fresh picks based on what you love" songs={madeForYouSongs} isLoading={isLoading} />
              {/* Trending Section */}
              <SectionGrid title="Trending" subtitle="What everyone's playing this week" songs={trendingSongs} isLoading={isLoading} />
            </SignedIn>

            <SignedOut>
              {/* Signed Out Message */}
              <p className="text-gray-400">Sign in to access personalized playlists!</p>
            </SignedOut>
          </div>
        </div>
      </ScrollArea>
    </main>
  );
};

export default HomePage;
