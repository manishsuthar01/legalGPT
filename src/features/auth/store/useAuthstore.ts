import type { User } from "@supabase/supabase-js";
import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";

interface AuthUser {
  id: string;
  email: string;
  name: string;
  isGuest: boolean;
}

interface AuthState {
  ready: boolean;
  user: AuthUser | null;
  guestUsed: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  ready: false,
  user: null,
  guestUsed: false,
  setUser: (user) => set((state) => ({
    ready: true,
    guestUsed: state.user?.id === user?.id && state.guestUsed,
    user: user && {
      id: user.id,
      email: user.email ?? "",
      name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Guest",
      isGuest: user.is_anonymous === true,
    },
  })),
  logout: async () => {
    const { error } = await createClient().auth.signOut({ scope: "local" });
    if (error) window.alert("Could not sign out. Please try again.");
  },
}));
