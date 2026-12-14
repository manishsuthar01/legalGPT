"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { workspacePath, defaultWorkspace } from "../lib/redirect";
import { useAuthStore } from "../store/useAuthstore";

export function GoogleButton({ switchAccount = false, disabled = false }: {
  switchAccount?: boolean;
  disabled?: boolean;
}) {
  const { user, ready } = useAuthStore();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function continueWithGoogle() {
    setBusy(true);
    setFailed(false);
    try {
      const { auth } = createClient();
      const { data: { session }, error: sessionError } = await auth.getSession();
      if (sessionError || (user?.isGuest && session?.user.id !== user.id)) {
        throw new Error("Session changed");
      }
      const current = new URL(window.location.href);
      const callback = new URL("/auth/callback", current.origin);
      const next = current.searchParams.get("redirectTo") || current.pathname;
      callback.searchParams.set("next", switchAccount ? defaultWorkspace : workspacePath(next));
      const credentials = {
        provider: "google" as const,
        options: { redirectTo: callback.href },
      };
      const { error } = session?.user.is_anonymous && !switchAccount
        ? await auth.linkIdentity(credentials)
        : await auth.signInWithOAuth(credentials);
      if (error) throw error;
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={!ready || busy || disabled}
        onClick={continueWithGoogle}
        className={switchAccount
          ? "text-xs font-medium text-iris underline cursor-pointer"
          : "w-full flex items-center justify-center gap-2 bg-white text-ink hover:bg-wash border border-rule text-[13px] font-medium rounded-md px-4 py-2.5 cursor-pointer disabled:opacity-60"}
      >
        {busy && <Loader2 size={15} className="animate-spin" />}
        {switchAccount ? "Sign in to an existing Google account" : "Continue with Google"}
      </button>
      {failed && <p role="alert" className="mt-2 text-xs text-rose-800">Google sign-in couldn’t start. Try again or use email.</p>}
    </div>
  );
}
