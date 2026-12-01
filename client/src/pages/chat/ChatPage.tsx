
import { useChatStore } from "@/stores/useChatStore";
import { useUser } from "@clerk/clerk-react";
import { useEffect, useRef } from "react";
import UsersList from "./components/UsersList";
import ChatHeader from './components/ChatHeader'
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import MessageInput from "./components/MessageInput";


const formatTime = (date: string) => {
	return new Date(date).toLocaleTimeString("en-US", {
		hour: "2-digit",
		minute: "2-digit",
		hour12: true,
	});
};

const ChatPage = () => {
  const { user } = useUser();
  const {messages, fetchMessages, fetchUsers, selectedUser, clearUnread } = useChatStore();
  const endRef = useRef<HTMLDivElement>(null);
  // TEMP PREVIEW DATA
  useEffect(() => {
    const img = (n: number) => `https://i.pravatar.cc/80?img=${n}`;
    const users = ["Adnan Shah", "Arsalan Khan", "Brock Lesnar", "Dhananjay Thakur", "Owais Qureshi", "Prathamesh Jha", "Saumili", "Selfish Roster"].map((n, i) => ({ _id: String(i), clerkId: "c" + i, fullName: n, imageUrl: img(i + 3) }));
    const msgs = Array.from({ length: 14 }).map((_, i) => ({ _id: "m" + i, senderId: i % 3 ? "c0" : "me", receiverId: i % 3 ? "me" : "c0", content: i === 5 ? "This is a much longer message to check that long text wraps nicely inside the bubble on very small phone screens without overflowing." : "Message number " + (i + 1), createdAt: new Date(Date.now() - (14 - i) * 60000).toISOString(), updatedAt: "" }));
    useChatStore.setState({ users, onlineUsers: new Set(["c0", "c2", "c5"]), messages: msgs, isLoading: false });
  }, []);

  // keep the newest message in view (opening a chat and on new messages)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, selectedUser]);

  // opening chat counts as reading notifications
  useEffect(() => {
    clearUnread();
  }, [clearUnread, messages.length]);

  useEffect(() => {
    if (user) fetchUsers();
  }, [fetchUsers, user]);

  useEffect(() => {
    if (selectedUser && false) fetchMessages(selectedUser.clerkId);
  }, [selectedUser, fetchMessages]);
  return (
    <main className="h-full overflow-hidden">
      <div className="h-full md:grid md:grid-cols-[88px_1fr] lg:grid-cols-[300px_1fr]">
        <div className={selectedUser ? "hidden h-full md:block" : "h-full"}>
          <UsersList />
        </div>

        <div className={`${selectedUser ? "flex" : "hidden md:flex"} h-full min-h-0 min-w-0 flex-col`}>
          {
            selectedUser ? (
             <>
             <ChatHeader/>
             <ScrollArea className='min-h-0 flex-1'>
             <div className='space-y-3 p-2 sm:space-y-4 sm:p-4'>
									{messages.map((message) => (
										<div
											key={message._id}
											className={`flex items-start gap-3 ${
												message.senderId === user?.id ? "flex-row-reverse" : ""
											}`}
										>
											<Avatar className='size-7 shrink-0 sm:size-8'>
												<AvatarImage
													src={
														message.senderId === user?.id
															? user.imageUrl
															: selectedUser.imageUrl
													}
												/>
											</Avatar>

											<div
												className={`rounded-2xl px-3 py-2 max-w-[80%] sm:max-w-[70%] break-words
													${message.senderId === user?.id ? "bg-[#2d2b51]" : "bg-zinc-800"}
												`}
											>
												<p className='text-sm'>{message.content}</p>
												<span className='mt-0.5 block text-[10px] text-zinc-300 sm:text-xs'>
													{formatTime(message.createdAt)}
												</span>
											</div>
										</div>
									))}
									<div ref={endRef} />
								</div>
							</ScrollArea>
              <MessageInput/>

             </>
            ) : (
              <NoConversationPlaceholder />
            )
          }
        </div>
      </div>
    </main>
  );
};

export default ChatPage;


const NoConversationPlaceholder = () => (
	<div className='flex flex-col items-center justify-center h-full space-y-6'>
		<img src="/logo.png" alt='' className='size-16 animate-bounce' />
		<div className='text-center'>
			<h3 className='text-zinc-300 text-lg font-medium mb-1'>No conversation selected</h3>
			<p className='text-zinc-500 text-sm'>Choose a friend to start chatting</p>
		</div>
	</div>
);
