import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatStore } from "@/stores/useChatStore";
import UserListSkelton from "@/components/skeltons/userListSkelton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

// Phones: full-width list with names. md: avatar-only strip. lg+: avatars with names.
const UsersList = () => {
  const { users, selectedUser, isLoading, setSelectedUser, onlineUsers } = useChatStore();

  return (
    <div className="h-full min-h-0 md:border-r md:border-zinc-800">
      <ScrollArea className="h-full">
        <h2 className="px-2 pb-1 pt-2 text-base font-bold md:hidden">Messages</h2>
        <div className="space-y-1 p-1 md:p-2 lg:p-3">
          {isLoading ? (
            <UserListSkelton />
          ) : users.length === 0 ? (
            <p className="px-2 py-8 text-center text-sm text-zinc-500">No friends yet.</p>
          ) : (
            users.map((user) => {
              const online = onlineUsers.has(user.clerkId);
              return (
                <button
                  type="button"
                  key={user._id}
                  onClick={() => setSelectedUser(user)}
                  aria-label={`Chat with ${user.fullName}`}
                  title={user.fullName}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors md:justify-center lg:justify-start lg:p-2.5",
                    selectedUser?.clerkId === user.clerkId ? "bg-[#2d2b51]" : "hover:bg-zinc-800/50"
                  )}
                >
                  <div className="relative shrink-0">
                    <Avatar className="size-11 md:size-12">
                      <AvatarImage src={user.imageUrl} />
                      <AvatarFallback>{user.fullName[0]}</AvatarFallback>
                    </Avatar>
                    <span
                      className={cn(
                        "absolute bottom-0 right-0 size-3 rounded-full ring-2 ring-black",
                        online ? "bg-emerald-500" : "bg-zinc-500"
                      )}
                    />
                  </div>
                  {/* name: shown on phones and lg+, hidden in the md avatar strip */}
                  <div className="min-w-0 flex-1 md:hidden lg:block">
                    <p className="truncate text-sm font-medium">{user.fullName}</p>
                    <p className={cn("text-xs", online ? "text-emerald-400/90" : "text-zinc-500")}>
                      {online ? "Online" : "Offline"}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default UsersList;
