import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Outlet } from "react-router-dom"
import LeftLayout from "./Components/LeftLayout";
import RightLayout from "./Components/RightLayout";
import AudioPlayer from "./Components/AudioPlayer";
import Topbar from "@/components/ui/Topbar";
import { PlaybackControls } from "./Components/PlayBackControls";
import { useEffect, useState } from "react";


const MainLayout = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();

    window.addEventListener('resize', checkMobile);

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, [])
  return (
    <div className="h-screen bg-black text-white flex flex-col">
      <AudioPlayer/>
      <div className="flex flex-1 overflow-hidden">
        {/* icon rail sits directly on the page background */}
        <LeftLayout/>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* navbar sits on the page background, above the content cards */}
          <Topbar/>
          <ResizablePanelGroup direction="horizontal" className="flex-1 pb-2 pr-2">
            <ResizablePanel defaultSize={isMobile ? 100 : 78}>
              <Outlet/>
            </ResizablePanel>

            {!isMobile && (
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
    </div>
  )
}

export default MainLayout