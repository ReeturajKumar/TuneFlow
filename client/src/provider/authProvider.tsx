import { axiosInstance } from "@/lib/axios";
import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";

// Shown only while Clerk works out who is signed in (usually a moment):
// the app's shape in grey placeholders, matching the page skeletons that follow.
const AppSkeleton = () => (
  <div className="flex h-dvh flex-col bg-black p-2" aria-busy="true" aria-label="Loading TuneFlow">
    <div className="flex flex-1 gap-2 overflow-hidden motion-safe:animate-pulse">
      <div className="hidden w-14 flex-col items-center gap-4 py-2 md:flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="size-9 rounded-xl bg-zinc-900" />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <div className="h-11 rounded-full bg-zinc-900" />
        <div className="flex gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-52 w-36 shrink-0 rounded-3xl bg-zinc-900 sm:h-56 sm:w-40" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-md bg-zinc-900" />
          ))}
        </div>
      </div>
      <div className="hidden w-72 rounded-2xl bg-zinc-900 md:block" />
    </div>
    <div className="mt-2 h-20 rounded-md bg-zinc-900 motion-safe:animate-pulse sm:h-24" />
  </div>
);

const AuthProviderComponent = ({ children }: { children: React.ReactNode }) => {
  const { getToken, userId, isLoaded } = useAuth();
  const { checkAdminStatus } = useAuthStore();
  const { initSocket, disconnectSocket } = useChatStore();

  // Clerk session tokens expire after ~60s, so fetch a fresh one per request
  useEffect(() => {
    const id = axiosInstance.interceptors.request.use(async (config) => {
      const token = await getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    return () => axiosInstance.interceptors.request.eject(id);
  }, [getToken]);

  // admin check and chat socket run in the background; pages don't wait for them
  useEffect(() => {
    if (!isLoaded) return;
    if (userId) {
      checkAdminStatus();
      initSocket(getToken);
    } else {
      useAuthStore.getState().reset();
    }
    return () => disconnectSocket();
  }, [isLoaded, checkAdminStatus, disconnectSocket, getToken, initSocket, userId]);

  if (!isLoaded) return <AppSkeleton />;

  return <>{children}</>;
};

export default AuthProviderComponent;
