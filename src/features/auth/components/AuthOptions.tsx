"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { workspacePath } from "../lib/redirect";
import { useAuthStore } from "../store/useAuthstore";
import { GoogleButton } from "./GoogleButton";

export function AuthOptions({ disabled }: { disabled: boolean }) {
  const user = useAuthStore(state => state.user);
  const params = useSearchParams();
  const error = params.get("authError");

  return (
    <div className="text-center text-xs space-y-3 mb-4 text-subtle">
      {error && (
        <div
          role="alert"
          className="rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-800 px-3 py-2 text-xs space-y-1.5"
        >
          <p>
            {error === "linked"
              ? "This Google account is already registered."
              : "Sign-in didn’t finish. Please try again."}
          </p>
          {error === "linked" && <GoogleButton switchAccount disabled={disabled} />}
        </div>
      )}
      <GoogleButton disabled={disabled} />
      <Link
        className="block text-iris font-medium hover:underline"
        href={workspacePath(params.get("redirectTo"))}
      >
        {user?.isGuest ? "Back to workspace" : "Continue as guest"}
      </Link>
      <div className="flex items-center gap-3 pt-1">
        <span className="h-px flex-1 bg-rule" /> or <span className="h-px flex-1 bg-rule" />
      </div>
    </div>
  );
}
