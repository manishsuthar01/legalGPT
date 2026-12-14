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
        <p className="text-rose-800" role="alert">
          {error === "linked" ? "That Google account is already linked. Choose another account or sign in to your existing workspace."
            : "Sign-in didn’t finish. Try again in the browser where you started."}
        </p>
      )}
      {user?.isGuest && <p>Keep your guest contracts by linking a Google account you haven’t used with LegalGPT.</p>}
      <GoogleButton disabled={disabled} />
      <Link className="block text-iris font-medium hover:underline" href={workspacePath(params.get("redirectTo"))}>
        {user?.isGuest ? "Return to guest workspace" : "Continue as guest"}
      </Link>
      {user?.isGuest && (
        <div className="border-t border-rule pt-3 space-y-2">
          <p>Switching to an existing account or using email opens a separate workspace. You’ll lose access to guest files.</p>
          <GoogleButton switchAccount disabled={disabled} />
        </div>
      )}
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-rule" /> or use email <span className="h-px flex-1 bg-rule" />
      </div>
    </div>
  );
}
