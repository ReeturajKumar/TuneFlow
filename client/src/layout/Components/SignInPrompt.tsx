import { Lock } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import SignInOAuthButton from "@/components/ui/SignInOAuthButton";
import { Song } from "@/types";

// shown when a signed-out listener reaches the end of the free preview
const SignInPrompt = ({
  open,
  onOpenChange,
  song,
  seconds,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  song: Song | null;
  seconds: number;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-sm border-zinc-800 bg-zinc-900 text-center">
      {song && (
        <div className="relative mx-auto size-28">
          <img src={song.imageUrl} alt="" className="size-full rounded-2xl object-cover" />
          <span className="absolute -bottom-2 -right-2 flex size-9 items-center justify-center rounded-full bg-[#6c63ff] ring-4 ring-zinc-900">
            <Lock className="size-4 text-white" />
          </span>
        </div>
      )}
      <DialogHeader className="sm:text-center">
        <DialogTitle className="text-center">Enjoying the music?</DialogTitle>
        <DialogDescription className="text-center">
          Guests can listen to {seconds} seconds of each song.
          {song ? ` Sign in to hear all of "${song.title}"` : " Sign in to hear full songs"} and everything else on TuneFlow.
        </DialogDescription>
      </DialogHeader>
      <SignInOAuthButton />
    </DialogContent>
  </Dialog>
);

export default SignInPrompt;
