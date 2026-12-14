import React, { useState, KeyboardEvent } from 'react';
import { ArrowUp } from 'lucide-react';

interface ChatInputProps {
  onSubmit: (message: string) => void;
  isLoading?: boolean;
}

export const ChatInput = ({ onSubmit, isLoading }: ChatInputProps) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (!message.trim() || isLoading) return;
    onSubmit(message);
    setMessage('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0">
      <div className="flex items-end gap-2 bg-surface-elevated border border-border-strong rounded-[22px] p-2 pl-4 focus-within:border-brand-accent focus-within:ring-1 focus-within:ring-brand-accent transition-colors">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about this contract…"
          aria-label="Contract question input"
          className="flex-1 min-w-0 bg-transparent text-base sm:text-[15px] text-fg-primary placeholder-fg-muted py-1.5 resize-none field-sizing-content focus:outline-none min-h-9 max-h-40 leading-6"
          rows={1}
        />
        <button
          type="button"
          onClick={handleSend}
          aria-label="Send message"
          disabled={isLoading || !message.trim()}
          className="size-9 shrink-0 bg-brand-primary hover:bg-brand-primary-hover disabled:bg-border-default disabled:text-fg-muted text-(--on-primary) rounded-full transition-colors flex items-center justify-center cursor-pointer disabled:cursor-default"
        >
          <ArrowUp size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-2 text-[11px] text-fg-muted text-center leading-tight">
        AI guidance · Check key terms against your contract.
      </p>
    </div>
  );
};

