import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { History, HomeIcon, LayoutDashboardIcon, Library, MessageCircle, Search, type LucideIcon } from "lucide-react";
import { SignedIn } from "@clerk/clerk-react";
import { useMusicStore } from "@/stores/useMusicStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { cn } from "@/lib/utils";
import logo from "../../../public/logo.png";

const itemClass = (isActive: boolean) =>
  cn(
    "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
    isActive ? "bg-[#6c63ff]/20 text-white" : "text-zinc-500 hover:bg-zinc-800/60 hover:text-white"
  );

const NavItem = ({ to, label, icon: Icon }: { to: string; label: string; icon: LucideIcon }) => (
  <NavLink to={to} end title={label} aria-label={label} className={({ isActive }) => itemClass(isActive)}>
    <Icon className="size-5" />
  </NavLink>
);

const LeftLayout = () => {
  const { albums, fetchAlbums, isLoading } = useMusicStore();
  const { isAdmin } = useAuthStore();

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  return (
    <nav className="flex h-full w-16 shrink-0 flex-col items-center gap-2 py-4" aria-label="Main">
      <NavLink to="/" title="TuneFlow" aria-label="TuneFlow home" className="mb-3">
        <img src={logo} alt="" className="size-8" />
      </NavLink>

      <NavItem to="/" label="Home" icon={HomeIcon} />
      <NavItem to="/search" label="Search" icon={Search} />
      <NavItem to="/library" label="Your Library" icon={Library} />
      <NavItem to="/recent" label="Recently played" icon={History} />

      <SignedIn>
        <NavItem to="/chat" label="Messages" icon={MessageCircle} />

        <div className="my-2 h-px w-6 shrink-0 bg-zinc-800" aria-hidden="true" />

        {/* Library: album covers. Padding keeps the active ring from being clipped;
            the mask fades covers out at the edges instead of slicing them. */}
        <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-2.5 overflow-y-auto px-1 py-2 [mask-image:linear-gradient(to_bottom,transparent,#000_12px,#000_calc(100%-32px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {isLoading && albums.length === 0
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="size-10 shrink-0 animate-pulse rounded-lg bg-zinc-800" />
              ))
            : albums.map((album) => (
                <NavLink
                  key={album._id}
                  to={`/albums/${album._id}`}
                  title={`${album.title} · ${album.artist}`}
                  aria-label={album.title}
                  className={({ isActive }) =>
                    cn(
                      "size-10 shrink-0 overflow-hidden rounded-lg ring-2 transition",
                      isActive ? "ring-[#6c63ff]" : "ring-transparent opacity-80 hover:opacity-100"
                    )
                  }
                >
                  <img src={album.imageUrl} alt="" className="size-full object-cover" />
                </NavLink>
              ))}
        </div>
      </SignedIn>

      {isAdmin && (
        <div className="mt-auto pt-2">
          <NavItem to="/admin-panel" label="Admin dashboard" icon={LayoutDashboardIcon} />
        </div>
      )}
    </nav>
  );
};

export default LeftLayout;
