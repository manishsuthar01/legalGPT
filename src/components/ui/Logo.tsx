"use client";

import React from "react";
import Link from "next/link";

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  href?: string;
}

export function LogoIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Upper Shield Frame */}
      <path
        d="M50 7L86 19.5V36L77 42V26L50 16.5L22 26V53L13 60V19.5L50 7Z"
        fill="currentColor"
      />
      {/* Sweeping Checkmark */}
      <path
        d="M13 66L33.5 41.5L47.5 55L95 27.5L47.5 67.5L33.5 53.5L18.5 68.5L13 66Z"
        fill="currentColor"
      />
      {/* Lower Shield Arc */}
      <path
        d="M14.5 69.5C20 81 33.5 89.5 50 94C69 89 83.5 73 86 50.5V46L77 52C74.5 69 63.5 80.5 50 84.5C37 80.5 26.5 71 23 59.5L14.5 69.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LegalGptLogo({
  className = "",
  size = 26,
  showText = true,
  href = "/",
}: LogoProps) {
  const content = (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      <LogoIcon size={size} className="text-ink" />
      {showText && (
        <span className="text-ink font-semibold text-xl tracking-[-0.06em]">
          legalgpt
        </span>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
