/* eslint-disable @typescript-eslint/no-explicit-any */
import { axiosInstance } from "@/lib/axios";
import {create} from "zustand";

interface AuthStore {
  isAdmin: boolean;
  isLoading: boolean;
  error: string | null;


  checkAdminStatus: () => Promise<void>;
  reset: () => void;
}


export const useAuthStore = create<AuthStore>((set) => ({
  isAdmin: false,
  // true until the first admin check (or reset when signed out) finishes,
  // so the admin page doesn't flash "Unauthorized" on reload
  isLoading: true,
  error: null,


  checkAdminStatus: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await axiosInstance.get("/admin/check");
      set({ isAdmin: response.data.admin });
    } catch (error: any) {
      set({ isAdmin: false, error: error.response?.data?.message || error.message });
    } finally{
      set({ isLoading: false });
    }
  },


  reset: () => {
    set({ isAdmin: false, isLoading: false, error: null });
  },
}))