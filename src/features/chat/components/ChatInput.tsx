import React, { useState, KeyboardEvent } from 'react';
import { SendHorizontal } from 'lucide-react';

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
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-3 border-t border-border-default bg-surface-inset pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0">
      <div className="relative flex items-end bg-surface-elevated border border-border-default rounded-xl overflow-hidden focus-within:border-brand-accent transition-colors">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about this contract... (Enter to send)"
          aria-label="Contract question input"
          className="w-full bg-transparent text-xs sm:text-[13px] text-fg-primary placeholder-fg-muted p-2.5 sm:p-3 pr-11 resize-none focus:outline-none min-h-[44px] max-h-[120px] leading-relaxed"
          rows={1}
        />
        <button
          type="button"
          onClick={handleSend}
          aria-label="Send message"
          disabled={isLoading || !message.trim()}
          className="absolute right-1.5 bottom-1.5 p-2 bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-30 disabled:hover:bg-brand-primary text-white rounded-lg transition-colors flex items-center justify-center outline-none cursor-pointer"
        >
          <SendHorizontal size={14} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1.5 px-1 text-[10px] text-fg-muted text-center leading-tight">
        LegalGPT uses third-party AI APIs for clause analysis and can make mistakes. Not legal advice.
      </p>
    </div>
  );
};

