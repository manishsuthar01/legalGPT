"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { workspacePath, defaultWorkspace } from "../lib/redirect";
import { useAuthStore } from "../store/useAuthstore";

export function GoogleButton({ switchAccount = false, disabled = false, compact = false }: {
  switchAccount?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  const { user, ready } = useAuthStore();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function continueWithGoogle() {
    setBusy(true);
    setErrorMsg(null);
    try {
      const { auth } = createClient();
      const { data: { session }, error: sessionError } = await auth.getSession();
      if (sessionError) throw sessionError;

      const current = new URL(window.location.href);
      const callback = new URL("/auth/callback", current.origin);
      const next = current.searchParams.get("redirectTo") || current.pathname;
      callback.searchParams.set("next", switchAccount ? defaultWorkspace : workspacePath(next));

      const credentials = {
        provider: "google" as const,
        options: { redirectTo: callback.href },
      };

      const isGuestSession = Boolean(session?.user?.is_anonymous ?? user?.isGuest);
      if (isGuestSession && !switchAccount && session?.user) {
        const { data, error } = await auth.linkIdentity(credentials);
        if (error) {
          // If manual linking is disabled or identity already exists, fall back to standard OAuth sign-in
          const msg = error.message?.toLowerCase() ?? "";
          if (msg.includes("manual linking") || msg.includes("already")) {
            const oauthRes = await auth.signInWithOAuth(credentials);
            if (oauthRes.error) throw oauthRes.error;
            if (oauthRes.data?.url) window.location.assign(oauthRes.data.url);
            return;
          }
          throw error;
        }
        if (data?.url) window.location.assign(data.url);
        return;
      }

      const { data, error } = await auth.signInWithOAuth(credentials);
      if (error) throw error;
      if (data?.url) window.location.assign(data.url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Google sign-in couldn’t start.";
      console.error("[GoogleButton] OAuth start failed:", err);
      setErrorMsg(message);
      setBusy(false);
    }
  }

  return (
    <div className={compact ? "shrink-0" : undefined}>
      <button
        type="button"
        disabled={!ready || busy || disabled}
        onClick={continueWithGoogle}
        className={switchAccount
          ? "text-xs font-medium text-iris underline cursor-pointer disabled:opacity-60"
          : compact
            ? "inline-flex items-center justify-center gap-2 bg-white text-[#15151a] hover:bg-[#eeece6] border border-rule text-xs font-medium rounded-md px-3 py-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            : "w-full flex items-center justify-center gap-2 bg-white text-[#15151a] hover:bg-[#eeece6] border border-rule text-[13px] font-medium rounded-md px-4 py-2.5 cursor-pointer disabled:opacity-60"}
      >
        {busy ? (
          <Loader2 size={15} className="animate-spin" />
        ) : !switchAccount ? (
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        ) : null}
        {switchAccount ? "Sign in to existing account" : "Continue with Google"}
      </button>
      {errorMsg && <p role="alert" className="mt-1.5 text-[11px] text-risk-high">{errorMsg}</p>}
    </div>
  );
}
