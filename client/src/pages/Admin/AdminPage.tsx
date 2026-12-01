import { useAuthStore } from "@/stores/useAuthStore";
import Header from "./components/Header";
import DashboardStats from "./components/DashboardStats";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Album, Mic2, Music } from "lucide-react";
import { TabsContent } from "@radix-ui/react-tabs";
import SongsTabContent from "./components/SongsTabContent";
import AlbumTabContent from "./components/AlbumTabContent";
import SingersTabContent from "./components/SingersTabContent";
import { useEffect } from "react";
import { useMusicStore } from "@/stores/useMusicStore";


const AdminPage = () => {
  const {isAdmin, isLoading, error} = useAuthStore();
  const {fetchAlbums, fetchSongs, fetchStats} = useMusicStore();

  useEffect(() => {
    fetchAlbums();
    fetchSongs();
    fetchStats();
  }, [fetchAlbums,fetchSongs,fetchStats]);

  

  if (!isAdmin && !isLoading) return <div className="p-8 text-zinc-400">{error || "Unauthorized - admin access only"}</div>;

  return (
  <div className="min-h-dvh bg-gradient-to-b from-zinc-900 via-zinc-900 to-black p-4 text-zinc-100 sm:p-8">
    <Header/>
    <DashboardStats/>
    <Tabs defaultValue="songs" className="space-y-8">
      <TabsList className="w-full bg-zinc-800/50 p-3 sm:w-auto">
        <TabsTrigger  value="songs" className="data-[state=active]:bg-zinc-700 w-full ">
          <Music className="mr-2 size-4" /> Songs
        </TabsTrigger>
        <TabsTrigger  value="albums" className="data-[state=active]:bg-zinc-700 w-full ">
          <Album className="mr-2 size-4" /> Albums
        </TabsTrigger>
        <TabsTrigger  value="singers" className="data-[state=active]:bg-zinc-700 w-full ">
          <Mic2 className="mr-2 size-4" /> Singers
        </TabsTrigger>
      </TabsList>

      <TabsContent value="songs">
        <SongsTabContent/>
      </TabsContent>

      <TabsContent value="albums">
        <AlbumTabContent/>
      </TabsContent>

      <TabsContent value="singers">
        <SingersTabContent/>
      </TabsContent>
    </Tabs>
  </div>
  )
}

export default AdminPage