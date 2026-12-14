"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "../store/useAuthstore";
import { GoogleButton } from "./GoogleButton";

export function GuestNotice({ report = false }: { report?: boolean }) {
  const { user, guestUsed } = useAuthStore();
  const path = usePathname();
  if (!user?.isGuest) return null;

  const title = report
    ? "Keep this report"
    : guestUsed
      ? "Free analysis used"
      : "1 free analysis · 5 questions";

  const subtitle = report || guestUsed
    ? "Sign in with Google to save reports and analyze more."
    : "Sign in to save your report across devices.";

  return (
    <aside className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md bg-lilac border border-lilac-line px-3.5 py-2.5 text-xs text-ink">
      <div className="min-w-0 space-y-0.5">
        <p className="font-semibold leading-snug">{title}</p>
        <p className="text-[11px] text-subtle leading-snug">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        <GoogleButton compact />
        <Link
          href={{ pathname: "/login", query: { redirectTo: path } }}
          className="text-[11px] text-iris hover:underline whitespace-nowrap"
        >
          Email
        </Link>
      </div>
    </aside>
  );
}
