'use client';

import { Bookmark, CheckCircle2, Menu, MessageSquare, Moon, PanelLeft, Sun } from 'lucide-react';
import { GuestNotice } from '@/features/auth/components/GuestNotice';
import { useAuthStore } from '@/features/auth/store/useAuthstore';

interface TopHeaderProps {
  documentName: string;
  status: 'analyzing' | 'complete' | 'empty';
  dark: boolean;
  onToggleTheme: () => void;
  onOpenChat?: () => void;
  onMenuToggle: () => void;
  isDesktopCollapsed: boolean;
  onToggleDesktopCollapse: () => void;
}

const action = 'items-center justify-center gap-2 size-9 rounded-lg text-fg-secondary hover:bg-surface-elevated hover:text-fg-primary cursor-pointer transition-colors';

export function TopHeader({
  documentName, status, dark, onToggleTheme, onOpenChat,
  onMenuToggle, isDesktopCollapsed, onToggleDesktopCollapse,
}: TopHeaderProps) {
  const guest = useAuthStore(state => state.user?.isGuest);
  const themeLabel = dark ? 'Switch to light mode' : 'Switch to dark mode';
  const title = status === 'empty' ? 'New contract' : documentName;

  return (
    <header className="h-[58px] flex items-center gap-2 px-3 sm:px-5 bg-canvas border-b border-border-default shrink-0">
      <button onClick={onMenuToggle} aria-label="Open workspace navigation" className={`${action} flex md:hidden shrink-0`}>
        <Menu size={19} />
      </button>
      <button
        onClick={onToggleDesktopCollapse}
        aria-label={isDesktopCollapsed ? 'Expand workspace navigation' : 'Collapse workspace navigation'}
        className={`${action} hidden md:flex shrink-0`}
      >
        <PanelLeft size={18} />
      </button>
      <h1 title={title} className="truncate text-sm sm:text-[15px] font-semibold tracking-tight">{title}</h1>
      <div className="ml-auto flex items-center gap-1.5 shrink-0">
        {status === 'complete' && (
          <>
            <span className="hidden xl:flex items-center gap-1.5 mr-3 text-[13px] text-fg-muted">
              <CheckCircle2 size={15} className="text-emerald-800" /> Audit complete
            </span>
            {guest && (
              <>
                <button
                  popoverTarget="save-report"
                  className="flex items-center gap-1.5 text-[13px] font-medium text-brand-accent bg-lilac rounded-lg px-3 py-2 hover:underline cursor-pointer"
                >
                  <Bookmark size={15} /> Save<span className="hidden sm:inline">report</span>
                </button>
                <div id="save-report" popover="auto" className="fixed inset-auto top-14 right-3 sm:right-6 w-[min(320px,92vw)] bg-transparent rounded-lg shadow-xl">
                  <GuestNotice report />
                </div>
              </>
            )}
            {onOpenChat && (
              <button onClick={onOpenChat} title="Open assistant (Ctrl+K)" className={`${action} hidden lg:flex w-auto! px-2 text-sm`}>
                <MessageSquare size={16} /> Ask assistant
              </button>
            )}
          </>
        )}
        <button onClick={onToggleTheme} title={themeLabel} aria-label={themeLabel} className={`${action} flex`}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
