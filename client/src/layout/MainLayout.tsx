import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Outlet } from "react-router-dom"
import LeftLayout from "./Components/LeftLayout";
import RightLayout from "./Components/RightLayout";
import AudioPlayer from "./Components/AudioPlayer";
import Topbar from "@/components/ui/Topbar";
import MobileNav from "./Components/MobileNav";
import { PlaybackControls } from "./Components/PlayBackControls";
import { useEffect, useState } from "react";


const MainLayout = () => {
  // friends panel only where it has room (1024px+); phones/tablets give content the full width
  const [showFriends, setShowFriends] = useState(() => window.innerWidth >= 1024);

  useEffect(() => {
    const checkWidth = () => {
      setShowFriends(window.innerWidth >= 1024);
    };

    checkWidth();

    window.addEventListener('resize', checkWidth);

    return () => {
      window.removeEventListener('resize', checkWidth);
    };
  }, [])
  return (
    <div className="h-dvh bg-black text-white flex flex-col">
      <AudioPlayer/>
      <div className="flex flex-1 overflow-hidden">
        {/* icon rail sits directly on the page background */}
        <LeftLayout/>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* navbar sits on the page background, above the content cards */}
          <Topbar/>
          <ResizablePanelGroup direction="horizontal" className="flex-1 px-2 pb-2 md:pl-0">
            <ResizablePanel defaultSize={showFriends ? 78 : 100}>
              <Outlet/>
            </ResizablePanel>

            {showFriends && (
              <>
                <ResizableHandle className="w-2 bg-black rounded-lg transition-colors" />
                <ResizablePanel defaultSize={22} minSize={0} maxSize={25} collapsedSize={0}>
                  <RightLayout/>
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </div>
      </div>
      <PlaybackControls/>
      <MobileNav/>
    </div>
  )
}

export default MainLayout