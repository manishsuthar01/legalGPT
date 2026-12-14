"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { LogoIcon } from "@/components/ui/Logo";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Shield,
  Menu,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAuthStore } from "@/features/auth/store/useAuthstore";

const links = [
  { name: "Features", href: "/#features" },
  { name: "Analysis", href: "/#demo" },
  { name: "Tools", href: "/tools" },
  { name: "Security", href: "/security" },
  { name: "Pipeline", href: "/#how-it-works" },
];

export function Header() {
  const pathname = usePathname();
  return <HeaderMenus key={pathname} home={pathname === "/"} />;
}

function HeaderMenus({ home }: { home: boolean }) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const user = useAuthStore((state) => state.user?.isGuest ? null : state.user);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", dismissOnEscape);
      if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setUserMenuOpen(true);
  };

  const handleMouseLeave = () => {
    menuTimeoutRef.current = setTimeout(() => {
      setUserMenuOpen(false);
    }, 200);
  };

  const initial = user?.name ? user.name[0] : user?.email ? user.email[0] : "U";
  const displayName = user?.name || user?.email?.split("@")[0] || "User";

  return (
    <header className={home ? "site-header on-hero" : "site-header"}>
      <div className="header-row">
        <Link href="/" className="brand-block">
          <LogoIcon size={24} />
          <span>legalgpt</span>
        </Link>
        <nav aria-label="Main navigation" className="nav-block">
          {links.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="hover:text-ink transition-colors duration-150 py-0.5"
            >
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="account-actions hidden lg:flex items-center gap-4">
          {user ? (
            <>
              {/* Workspace CTA Button */}
              <Link
                href="/app/contracts/new"
                className="flex items-center gap-1.5 bg-ink hover:bg-[#2c2735] text-white px-5 rounded-[6px] text-[13px] font-medium transition-all shadow-sm active:scale-[0.98]"
              >
                <span>Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              {/* User Avatar with Hover Dropdown */}
              <div
                ref={menuRef}
                className="relative"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-label="User profile menu"
                  aria-expanded={userMenuOpen}
                  className="flex items-center gap-1.5 p-1 pr-2 rounded-full bg-wash border border-rule hover:border-rule transition-colors cursor-pointer group"
                >
                  <div className="w-6 h-6 rounded-full bg-ink flex items-center justify-center text-xs font-bold text-white uppercase">
                    {initial}
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-subtle group-hover:text-ink transition-transform duration-150 ${userMenuOpen ? "rotate-180 text-ink" : ""
                      }`}
                  />
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 mt-2 w-60 rounded-xl bg-white border border-rule shadow-xl p-1.5 z-50 select-text"
                    >
                      {/* User Info Header */}
                      <div className="px-3 py-2 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center text-xs font-bold text-white uppercase shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-ink text-xs font-semibold truncate capitalize">
                            {displayName}
                          </p>
                          <p className="text-subtle text-[10px] truncate font-mono">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="h-px bg-wash my-1" />

                      {/* Menu Items */}
                      <div className="flex flex-col gap-0.5">
                        <Link
                          href="/app/contracts/new"
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-body hover:text-ink hover:bg-wash transition-colors group"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-iris" />
                          <span>Audit Workspace</span>
                        </Link>

                        <Link
                          href="/security"
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-body hover:text-ink hover:bg-wash transition-colors"
                        >
                          <Shield className="w-3.5 h-3.5 text-subtle" />
                          <span>Security &amp; Encryption</span>
                        </Link>
                      </div>

                      <div className="h-px bg-wash my-1" />

                      {/* Logout Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-500" />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-ink hover:text-ink/80 transition-colors font-medium text-[13px] rounded-[6px]"
              >
                Log in
              </Link>
              <Link
                href="/app/contracts/new"
                className="flex items-center gap-1.5 bg-ink hover:bg-[#2c2735] text-white px-5 rounded-[6px] text-[13px] font-medium transition-all shadow-sm active:scale-[0.98]"
              >
                <span>Get Started Free</span><ArrowRight size={14} aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          {user && (
            <Link
              href="/app/contracts/new"
              className="bg-ink text-white text-[11px] font-medium px-3 py-1.5 rounded-full"
            >
              Workspace
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
            className="p-2 text-ink bg-wash hover:bg-rule rounded-full transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Overlay - Floats over page without shifting hero */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop Scrim */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 top-[60px] bg-black/25 backdrop-blur-[2px] z-40"
            />

            {/* Dropdown Floating Panel */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="lg:hidden absolute top-full left-0 right-0 w-full bg-white/98 backdrop-blur-md border-b border-rule px-5 py-4 flex flex-col gap-3 shadow-[0_12px_32px_rgba(0,0,0,0.12)] z-50"
            >
              <nav className="flex flex-col gap-1">
                {links.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-body hover:text-ink hover:bg-gray-50 px-2 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>

              <div className="h-px bg-wash my-1" />

              {user ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 py-1 px-2">
                    <div className="w-6 h-6 rounded-full bg-ink flex items-center justify-center text-xs font-bold text-white uppercase">
                      {initial}
                    </div>
                    <span className="text-ink text-xs font-medium truncate">
                      {user.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2 text-xs text-rose-600 py-1.5 px-2 rounded-lg hover:bg-rose-50 text-left font-medium cursor-pointer transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center text-xs text-ink font-medium py-2.5 border border-rule rounded-full hover:bg-gray-50 transition-colors"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/app/contracts/new"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center text-xs bg-iris hover:bg-iris-deep text-white py-2.5 rounded-full font-medium transition-colors shadow-sm"
                  >
                    Get Started Free
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
