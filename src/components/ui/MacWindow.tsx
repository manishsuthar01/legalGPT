"use client";

import React from "react";
import { FileText } from "lucide-react";

interface MacWindowProps {
  title?: string;
  statusBadge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
}

export const MacWindow: React.FC<MacWindowProps> = ({
  title = "contract_analysis.pdf",
  statusBadge,
  children,
  className = "",
  headerClassName = "",
  bodyClassName = "",
}) => {
  return (
    <div
      className={`rounded-lg border border-rule bg-white overflow-hidden transition-all duration-200 ${className}`}
    >
      {/* Editorial Titlebar */}
      <div
        className={`px-4 py-3 bg-paper border-b border-rule flex items-center justify-between select-none ${headerClassName}`}
      >
        {/* Monospace File Name / Title */}
        <div className="flex items-center gap-1.5 font-mono text-xs text-ink font-medium tracking-tight min-w-0 truncate pr-2">
          <FileText size={13} className="text-iris" />
          <span className="truncate">{title}</span>
        </div>

        {/* Right side slot */}
        <div className="flex items-center justify-end shrink-0 text-xs">
          {statusBadge || (
            <span className="text-[10px] uppercase font-mono tracking-wider text-subtle">
              AUDITED
            </span>
          )}
        </div>
      </div>

      {/* Window Body */}
      <div className={`relative ${bodyClassName}`}>{children}</div>
    </div>
  );
};
