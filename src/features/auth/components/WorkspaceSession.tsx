"use client";

import { Fragment, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "../store/useAuthstore";
import { GoogleButton } from "./GoogleButton";
import Link from "next/link";

let pending: Promise<unknown> | undefined;

async function startGuest() {
  const { auth } = createClient();
  // Recheck the cookie after other tabs have finished opening a workspace.
  const { data: { session }, error } = await auth.getSession();
  if (error) throw error;
  if (session) {
    useAuthStore.getState().setUser(session.user);
    return;
  }
  const result = await auth.signInAnonymously();
  if (result.error || !result.data.session) throw new Error("Guest access unavailable");
}

function openWorkspace() {
  pending ??= (navigator.locks
    ? navigator.locks.request("legalgpt-workspace", startGuest)
    : startGuest()
  ).finally(() => { pending = undefined; });
  return pending;
}

export function WorkspaceSession({ children }: { children: React.ReactNode }) {
  const { ready, user } = useAuthStore();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ready || user || failed) return;
    let active = true;
    openWorkspace().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [ready, user, failed]);

  // Remount when switching accounts so one user's report never stays on screen.
  if (user) return <Fragment key={user.id}>{children}</Fragment>;

  return (
    <main className="min-h-dvh flex items-center justify-center bg-canvas px-6 text-sm text-fg-primary">
      {failed ? (
        <div className="max-w-sm space-y-4 text-center">
          <p role="alert">Guest access is unavailable right now. Try again or sign in to continue.</p>
          <GoogleButton />
          <div className="flex justify-center gap-5">
            <Link className="underline" href="/login">Sign in with email</Link>
            <button className="underline cursor-pointer" onClick={() => setFailed(false)}>Try again</button>
          </div>
        </div>
      ) : (
        <span role="status" className="flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" /> Opening workspace…
        </span>
      )}
    </main>
  );
}
