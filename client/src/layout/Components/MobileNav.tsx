import { NavLink } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { History, HomeIcon, LayoutDashboardIcon, Library, MessageCircle, type LucideIcon } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { cn } from "@/lib/utils";

const Tab = ({ to, label, icon: Icon }: { to: string; label: string; icon: LucideIcon }) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      cn("flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] font-medium", isActive ? "text-white" : "text-zinc-500")
    }
  >
    {({ isActive }) => (
      <>
        <span className={cn("flex h-7 w-12 items-center justify-center rounded-full", isActive && "bg-[#6c63ff]/20 text-[#a79fff]")}>
          <Icon className="size-5" />
        </span>
        {label}
      </>
    )}
  </NavLink>
);

// phones only: replaces the left icon rail with a bottom tab bar
const MobileNav = () => {
  const { isSignedIn } = useAuth();
  const { isAdmin } = useAuthStore();

  return (
    <nav
      aria-label="Main"
      className="flex border-t border-zinc-900 bg-black px-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <Tab to="/" label="Home" icon={HomeIcon} />
      <Tab to="/library" label="Library" icon={Library} />
      <Tab to="/recent" label="Recent" icon={History} />
      {isSignedIn && <Tab to="/chat" label="Messages" icon={MessageCircle} />}
      {isAdmin && <Tab to="/admin-panel" label="Admin" icon={LayoutDashboardIcon} />}
    </nav>
  );
};

export default MobileNav;
