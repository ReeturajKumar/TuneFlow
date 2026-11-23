import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { HeadphonesIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatStore } from "@/stores/useChatStore";
import { cn } from "@/lib/utils";
import { User } from "@/types";

// activity strings look like "Playing <title> by <artist>"; anything else is not playing
const parseActivity = (activity?: string) => {
  if (!activity?.startsWith("Playing ")) return null;
  const text = activity.slice("Playing ".length);
  const at = text.lastIndexOf(" by ");
  return at === -1 ? { title: text, artist: "" } : { title: text.slice(0, at), artist: text.slice(at + 4) };
};

type Friend = User & { online: boolean; playing: ReturnType<typeof parseActivity> };

const Equalizer = () => (
  <div className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
    {[0, 0.2, 0.4].map((delay) => (
      <span
        key={delay}
        className="h-full w-[3px] origin-bottom scale-y-50 rounded-full bg-[#8b84ff] motion-safe:animate-equalize"
        style={{ animationDelay: `${delay}s` }}
      />
    ))}
  </div>
);

const StatusDot = ({ online }: { online: boolean }) => (
  <span
    className={cn(
      "absolute bottom-0 right-0 size-3 rounded-full border-2 border-zinc-900",
      online ? "bg-emerald-500" : "bg-zinc-600"
    )}
    aria-label={online ? "Online" : "Offline"}
  />
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="px-2 pb-1.5 pt-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{children}</p>
);

// friends listening right now: spinning ring + equalizer mark them
const ListeningRow = ({ f }: { f: Friend }) => (
  <li className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-zinc-800/60">
    <div className="relative size-10 shrink-0">
      <div
        className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#6c63ff,#2c2b8e,#a79fff,#6c63ff)] motion-safe:animate-spin-slow"
        aria-hidden="true"
      />
      <Avatar className="absolute inset-[2px] size-auto border-2 border-zinc-900">
        <AvatarImage src={f.imageUrl} alt={f.fullName} />
        <AvatarFallback>{f.fullName[0]}</AvatarFallback>
      </Avatar>
      <StatusDot online />
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-semibold text-white">{f.fullName}</p>
      <p className="truncate text-[11px] text-zinc-400">
        {f.playing?.artist ? `${f.playing.artist} - ${f.playing.title}` : f.playing?.title}
      </p>
    </div>
    <Equalizer />
  </li>
);

const FriendRow = ({ f }: { f: Friend }) => (
  <li className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-zinc-800/60">
    <div className="relative shrink-0">
      <Avatar className={cn("size-9", !f.online && "opacity-50 grayscale")}>
        <AvatarImage src={f.imageUrl} alt={f.fullName} />
        <AvatarFallback>{f.fullName[0]}</AvatarFallback>
      </Avatar>
      <StatusDot online={f.online} />
    </div>
    <div className="min-w-0 flex-1">
      <p className={cn("truncate text-sm font-medium", f.online ? "text-zinc-100" : "text-zinc-500")}>{f.fullName}</p>
      <p className={cn("text-[11px]", f.online ? "text-emerald-400/90" : "text-zinc-600")}>
        {f.online ? "Online" : "Offline"}
      </p>
    </div>
  </li>
);

const RightLayout = () => {
  const { users, fetchUsers, onlineUsers, userActivities } = useChatStore();
  const { user } = useUser();

  useEffect(() => {
    if (user) fetchUsers();
  }, [fetchUsers, user]);

  const friends: Friend[] = users
    .map((u) => {
      const online = onlineUsers.has(u.clerkId);
      return { ...u, online, playing: online ? parseActivity(userActivities.get(u.clerkId)) : null };
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName));

  const listening = friends.filter((f) => f.playing);
  const online = friends.filter((f) => f.online && !f.playing);
  const offline = friends.filter((f) => !f.online);

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-3">
      <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-2">
        <h2 className="text-lg font-bold tracking-tight">Friends Activity</h2>
        {user && (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
            {listening.length + online.length} online
          </span>
        )}
      </div>

      {!user ? (
        <LoginPrompt />
      ) : friends.length === 0 ? (
        <p className="px-2 py-8 text-center text-sm text-zinc-500">No friends yet.</p>
      ) : (
        <>
          <ScrollArea className="min-h-0 flex-1">
            <div className="pb-3">
              {listening.length > 0 && (
                <>
                  <SectionLabel>Listening now</SectionLabel>
                  <ul className="space-y-2">
                    {listening.map((f) => (
                      <ListeningRow key={f._id} f={f} />
                    ))}
                  </ul>
                </>
              )}
              {online.length > 0 && (
                <>
                  <SectionLabel>Online</SectionLabel>
                  <ul className="space-y-0.5">
                    {online.map((f) => (
                      <FriendRow key={f._id} f={f} />
                    ))}
                  </ul>
                </>
              )}
              {offline.length > 0 && (
                <>
                  <SectionLabel>Offline</SectionLabel>
                  <ul className="space-y-0.5">
                    {offline.map((f) => (
                      <FriendRow key={f._id} f={f} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </ScrollArea>

          <div className="pt-2">
            <Link
              to="/chat"
              className="flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#4b44c9] text-sm font-semibold text-white shadow-lg shadow-[#6c63ff]/20 transition hover:brightness-110"
            >
              View All
            </Link>
          </div>
        </>
      )}
    </aside>
  );
};

export default RightLayout;

const LoginPrompt = () => (
  <div className="flex flex-1 flex-col items-center justify-center space-y-4 p-6 text-center">
    <div className="relative">
      <div
        className="absolute -inset-1 animate-pulse rounded-full bg-gradient-to-b from-[#6c63ff] via-[#2c2b8e] to-[#2c2b8e] opacity-75 blur-lg"
        aria-hidden="true"
      />
      <div className="relative rounded-full bg-zinc-900 p-4">
        <HeadphonesIcon className="size-8 text-[#6c63ff]" />
      </div>
    </div>
    <div className="max-w-[250px] space-y-2">
      <h3 className="text-lg font-semibold text-white">See What Friends Are Playing</h3>
      <p className="text-sm text-zinc-400">Login to discover what music your friends are enjoying right now</p>
    </div>
  </div>
);
