import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChatStore } from "@/stores/useChatStore";
import { useUser } from "@clerk/clerk-react";
import { Send } from "lucide-react";
import { useState } from "react";


const MessageInput = () => {
  const [newMessage, setNewMessage] = useState("");
	const { user } = useUser();
	const { selectedUser, sendMessage } = useChatStore();

	const handleSend = () => {
		if (!selectedUser || !user || !newMessage.trim()) return;
		sendMessage(selectedUser.clerkId, newMessage.trim());
		setNewMessage("");
	};

	return (
		<div className='mt-auto border-t border-zinc-800 p-2 sm:p-4'>
			<div className='flex gap-2'>
				<Input
					placeholder='Type a message'
					value={newMessage}
					onChange={(e) => setNewMessage(e.target.value)}
					className='h-10 rounded-full border-none bg-zinc-800 px-4 text-base sm:text-sm'
					onKeyDown={(e) => e.key === "Enter" && handleSend()}
				/>

				<Button size={"icon"} onClick={handleSend} disabled={!newMessage.trim()} aria-label="Send message" className="size-10 shrink-0 rounded-full">
					<Send className='size-4' />
				</Button>
			</div>
		</div>
	);
};

export default MessageInput