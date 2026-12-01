import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatStore } from "@/stores/useChatStore";

const ChatHeader = () => {
  const { selectedUser, onlineUsers, setSelectedUser } = useChatStore();

  if (!selectedUser) return null;
  const online = onlineUsers.has(selectedUser.clerkId);

  return (
    <div className="flex items-center gap-2 rounded-xl bg-[#323053] p-2 sm:gap-3 sm:p-3 md:rounded-none">
      {/* phones: back to the friends list */}
      <button
        type="button"
        onClick={() => setSelectedUser(null)}
        aria-label="Back to messages"
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 hover:text-white md:hidden"
      >
        <ArrowLeft className="size-5" />
      </button>
      <Avatar className="size-9 sm:size-10">
        <AvatarImage src={selectedUser.imageUrl} />
        <AvatarFallback>{selectedUser.fullName[0]}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h2 className="truncate text-sm font-semibold sm:text-base">{selectedUser.fullName}</h2>
        <p className={online ? "text-xs text-emerald-400/90" : "text-xs text-zinc-400"}>{online ? "Online" : "Offline"}</p>
      </div>
    </div>
  );
};

export default ChatHeader;
