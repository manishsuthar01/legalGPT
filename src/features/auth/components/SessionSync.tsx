"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "../store/useAuthstore";

export function SessionSync() {
  useEffect(() => {
    // Drop the previous store's redundant persisted copy of the access token.
    try { localStorage.removeItem("auth-storage"); } catch {}
    const { data: { subscription } } = createClient().auth.onAuthStateChange((_, session) => {
      useAuthStore.getState().setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);
  return null;
}
