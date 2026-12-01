import { cn } from "@/lib/utils";

// animated "now playing" bars; motion stops for users who prefer reduced motion
const Equalizer = ({ className }: { className?: string }) => (
  <div className={cn("flex h-3.5 items-end gap-[2px]", className)} aria-hidden="true">
    {[0, 0.2, 0.4].map((delay) => (
      <span
        key={delay}
        className="h-full w-[3px] origin-bottom scale-y-50 rounded-full bg-current motion-safe:animate-equalize"
        style={{ animationDelay: `${delay}s` }}
      />
    ))}
  </div>
);

export default Equalizer;
