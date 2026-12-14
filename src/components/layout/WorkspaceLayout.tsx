'use client';

import React, { useState } from 'react';
import { LeftSidebar } from './LeftSidebar';
import { TopHeader } from './TopHeader';

interface WorkspaceLayoutProps {
  children: React.ReactNode;
  documentName: string;
  status: 'analyzing' | 'complete' | 'empty';
  onOpenChat?: () => void;
  activeContractId?: string;
  onSelectContract?: (contractId: string) => void;
}

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({ 
  children, 
  documentName, 
  status, 
  onOpenChat,
  activeContractId,
  onSelectContract
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);

  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('legalgpt_workspace_theme') !== 'light'; }
    catch { return true; }
  });

  const toggleTheme = () => {
    setDark(!dark);
    try { localStorage.setItem('legalgpt_workspace_theme', dark ? 'light' : 'dark'); }
    catch { /* The theme still works when browser storage is disabled. */ }
  };

  return (
    <div data-theme={dark ? 'dark' : 'light'} className="workspace flex h-[100dvh] bg-canvas text-fg-primary overflow-hidden relative font-sans">
      {/* Sidebar - off-canvas on mobile, expandable/collapsible rail on desktop */}
      <div 
        className={`
          fixed inset-y-0 left-0 z-50 w-[min(280px,85vw)] transform transition-transform duration-200 ease-out
          ${isMobileMenuOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full'}
          md:relative md:translate-x-0 shrink-0
          ${isDesktopCollapsed ? 'md:w-[64px]' : 'md:w-[228px] xl:w-[248px]'}
        `}
      >
        <LeftSidebar
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          activeContractId={activeContractId}
          onSelectContract={(id) => {
            setIsMobileMenuOpen(false);
            onSelectContract?.(id);
          }}
          isCollapsed={isDesktopCollapsed}
        />
      </div>

      {/* Mobile backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-xs transition-opacity duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main content container */}
      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden bg-canvas">
        <TopHeader 
          documentName={documentName} 
          status={status} 
          dark={dark}
          onToggleTheme={toggleTheme}
          onOpenChat={onOpenChat}
          onMenuToggle={() => setIsMobileMenuOpen(true)}
          isDesktopCollapsed={isDesktopCollapsed}
          onToggleDesktopCollapse={() => setIsDesktopCollapsed(prev => !prev)}
        />
        <main className="flex-1 overflow-hidden relative h-full min-h-0 bg-canvas">
          {children}
        </main>
      </div>
    </div>
  );
};
