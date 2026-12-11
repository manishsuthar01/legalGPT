import React from 'react';
import { HelpCircle, ArrowRight } from 'lucide-react';

interface SuggestedPromptProps {
  text: string;
  onClick: () => void;
}

export const SuggestedPrompt: React.FC<SuggestedPromptProps> = ({ text, onClick }) => {
  return (
    <button 
      type="button"
      onClick={onClick}
      className="flex items-center justify-between gap-2 px-3 py-2 bg-surface-elevated border border-border-default hover:border-border-strong hover:bg-surface-overlay rounded-lg text-xs text-fg-secondary hover:text-fg-primary transition-colors text-left outline-none cursor-pointer group"
    >
      <div className="flex items-center gap-2 min-w-0">
        <HelpCircle size={13} className="text-brand-accent shrink-0" aria-hidden="true" />
        <span className="truncate">{text}</span>
      </div>
      <ArrowRight size={11} className="text-fg-muted group-hover:text-fg-primary transition-colors shrink-0" />
    </button>
  );
};

