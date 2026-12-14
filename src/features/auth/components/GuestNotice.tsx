"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "../store/useAuthstore";
import { GoogleButton } from "./GoogleButton";

export function GuestNotice({ report = false }: { report?: boolean }) {
  const { user, guestUsed } = useAuthStore();
  const path = usePathname();
  if (!user?.isGuest) return null;

  return (
    <aside className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-md bg-lilac border border-lilac-line p-3 text-xs text-ink">
      <div className="flex-1 min-w-44 space-y-1">
        <p className="font-semibold">{report ? "Keep this report" : guestUsed ? "You’ve used your free analysis" : "1 free analysis · No sign-up needed"}</p>
        <p className="leading-relaxed">
          {report || guestUsed
            ? "Link Google to keep your work across devices and analyze more contracts."
            : "Ask up to 5 questions. Link Google to keep your report if you clear your cookies."}
        </p>
        <Link href={{ pathname: "/login", query: { redirectTo: path } }} className="inline-block text-iris underline">
          Other sign-in options
        </Link>
      </div>
      <GoogleButton />
    </aside>
  );
}
