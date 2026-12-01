import { SignedIn, SignedOut, UserButton, useUser } from "@clerk/clerk-react";
import { useEffect } from "react";
import { MessageCircle, Search, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import SignInOAuthButton from "./SignInOAuthButton";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import { useMusicStore } from "@/stores/useMusicStore";
import { cn } from "@/lib/utils";

const iconBtn =
  "relative flex size-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white";

const Topbar = () => {
  const { isAdmin } = useAuthStore();
  const { genres, fetchGenres } = useMusicStore();
  const { users, onlineUsers } = useChatStore();
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    fetchGenres();
  }, [fetchGenres]);
  const { pathname } = useLocation();
  const [params] = useSearchParams();

  const onSearchPage = pathname === "/search";
  const query = onSearchPage ? params.get("q") ?? "" : "";

  // the URL is the single source of truth for the query, so the Search page and the bar stay in sync
  const search = (q: string) =>
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search", { replace: onSearchPage });

  // quick chips: most-used genres (server sorts by song count)
  const topGenres = genres.slice(0, 3);
  const friendOnline = users.some((u) => onlineUsers.has(u.clerkId));

  return (
    <header className="flex items-center gap-2 px-2 py-2 md:gap-3 md:pl-0">
      {/* phones: logo here, since the side rail is hidden */}
      <Link to="/" aria-label="TuneFlow home" className="shrink-0 md:hidden">
        <img src="/logo.png" alt="" className="size-8" />
      </Link>
      {/* Search pill */}
      <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 pl-3.5 pr-1.5 md:h-11 md:pl-4">
        <Search className="size-4 shrink-0 text-zinc-400" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Search songs, artists, genres..."
          aria-label="Search"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
        />
        <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
          {topGenres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => search(genre)}
              className={cn(
                "max-w-[120px] truncate rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                query === genre
                  ? "border-[#6c63ff] bg-[#6c63ff]/20 text-white"
                  : "border-zinc-700 bg-zinc-800 text-zinc-300 hover:text-white"
              )}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <SignedIn>
        <div className="hidden h-11 shrink-0 items-center gap-0.5 rounded-full border border-zinc-800 bg-zinc-900 px-1 md:flex">
          {isAdmin && (
            <Link to="/admin-panel" className={iconBtn} title="Admin dashboard" aria-label="Admin dashboard">
              <ShieldCheck className="size-[18px]" />
            </Link>
          )}
          <Link to="/chat" className={iconBtn} title="Messages" aria-label="Messages">
            <MessageCircle className="size-[18px]" />
            {friendOnline && (
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#6c63ff]" aria-label="Friends online" />
            )}
          </Link>
        </div>
      </SignedIn>

      {/* Account */}
      <SignedIn>
        <div className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 p-1 md:h-11 md:pl-4 md:pr-1.5">
          <span className="hidden max-w-[120px] truncate text-sm font-medium md:inline">{user?.firstName}</span>
          <UserButton appearance={{ elements: { avatarBox: "size-8" } }} />
        </div>
      </SignedIn>
      <SignedOut>
        <div className="shrink-0 [&_button]:h-10 [&_button]:rounded-full [&_button]:px-4 md:[&_button]:h-11 md:[&_button]:px-5">
          <SignInOAuthButton />
        </div>
      </SignedOut>
    </header>
  );
};

export default Topbar;
