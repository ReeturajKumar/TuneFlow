import { useState } from "react";
import { Check, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn, noScrollbar } from "@/lib/utils";

export type PickerItem = { id: string; label: string; imageUrl?: string; sub?: string };

// searchable grid of toggle chips (singers, playlists); `selected` holds item ids
const MultiPicker = ({
  label,
  items,
  selected,
  onToggle,
  searchPlaceholder,
  emptyText,
  round = false,
  listClassName,
}: {
  label: string;
  items: PickerItem[];
  selected: string[];
  onToggle: (id: string) => void;
  searchPlaceholder: string;
  emptyText: string;
  round?: boolean;
  listClassName?: string;
}) => {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = items.filter((i) => i.label.toLowerCase().includes(q));

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="border-zinc-700 bg-zinc-800 pl-9"
        />
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">{emptyText}</p>
      ) : (
        // p-0.5 leaves room for the selected ring so the scroll box doesn't clip it
        <ul className={cn("grid max-h-60 grid-cols-2 gap-2 overflow-y-auto p-0.5 sm:grid-cols-3", noScrollbar, listClassName)}>
          {visible.map((item) => {
            const isOn = selected.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onToggle(item.id)}
                  aria-pressed={isOn}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg p-1.5 pr-2 text-left text-sm transition-colors",
                    isOn ? "bg-[#6c63ff]/20 ring-1 ring-[#6c63ff]" : "bg-zinc-800/60"
                  )}
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt=""
                      className={cn("size-8 shrink-0 object-cover", round ? "rounded-full" : "rounded-md")}
                    />
                  ) : (
                    <span className={cn("flex size-8 shrink-0 items-center justify-center bg-zinc-700 text-xs", round ? "rounded-full" : "rounded-md")}>
                      {item.label[0]}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{item.label}</span>
                    {item.sub && <span className="block truncate text-xs text-zinc-500">{item.sub}</span>}
                  </span>
                  {isOn && <Check className="size-4 shrink-0 text-[#8f88ff]" />}
                </button>
              </li>
            );
          })}
          {visible.length === 0 && (
            <li className="col-span-full py-4 text-center text-sm text-zinc-500">Nothing matches "{query}"</li>
          )}
        </ul>
      )}
    </div>
  );
};

export default MultiPicker;
