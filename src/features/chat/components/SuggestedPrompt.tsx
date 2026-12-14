import React from 'react';
import { ArrowRight } from 'lucide-react';

interface SuggestedPromptProps {
  text: string;
  onClick: () => void;
}

export const SuggestedPrompt: React.FC<SuggestedPromptProps> = ({ text, onClick }) => {
  return (
    <button 
      type="button"
      onClick={onClick}
      className="flex items-center justify-between gap-3 px-4 py-3 bg-transparent border border-border-default hover:border-border-strong hover:bg-surface-overlay rounded-xl text-sm text-fg-secondary hover:text-fg-primary transition-colors text-left outline-none cursor-pointer group"
    >
      <span>{text}</span>
      <ArrowRight size={15} className="text-fg-muted group-hover:text-brand-accent transition-colors shrink-0" />
    </button>
  );
};

