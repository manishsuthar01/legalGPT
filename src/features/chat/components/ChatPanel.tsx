'use client';

import React, { useEffect, useRef } from 'react';
import { ChatMessage } from './ChatMessage';
import { SuggestedPrompt } from './SuggestedPrompt';
import { ChatInput } from './ChatInput';
import { mockChatData } from '../mock/chatData';
import useContractChat from '../hooks/useContractChat';
import { PanelRightClose, Loader2 } from 'lucide-react';
import { LogoIcon } from '@/components/ui/Logo';
import { GoogleButton } from '@/features/auth/components/GoogleButton';

interface ChatPanelProps {
  contractId?: string;
  onClose?: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ contractId, onClose }) => {
  const { sendMessage, error, loading, messages, guestLimit } = useContractChat(contractId);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, guestLimit, error]);

  const handleSubmit = (message: string) => {
    if (!message.trim()) return;
    sendMessage({ message });
  };

  return (
    <div className="flex flex-col flex-1 h-full bg-surface-base lg:border-l border-border-default min-h-0 overflow-hidden">
      <div className="hidden lg:flex px-5 py-3 items-center gap-2.5 shrink-0">
        <LogoIcon size={22} className="text-brand-accent" />
        <h2 className="text-fg-primary font-semibold text-[15px]">Contract assistant</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            title="Close assistant (Ctrl+K)"
            aria-label="Close assistant panel"
            className="ml-auto p-2 text-fg-muted hover:text-fg-primary hover:bg-surface-elevated rounded-md cursor-pointer"
          >
            <PanelRightClose size={18} />
          </button>
        )}
      </div>

      <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-[680px] min-h-full flex flex-col gap-5 px-5 py-4 sm:px-6">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              role={msg.role === 'user' ? 'user' : 'assistant'}
              content={msg.content}
              timestamp={msg.created_at || ''}
            />
          ))}

          {/* Suggested Inquiries when conversation is empty */}
          {messages.length === 0 && (
            <div className="my-auto w-full max-w-sm mx-auto py-4">
              <h3 className="font-serif text-[32px] leading-tight tracking-tight mb-5">
                What would you like <em className="text-brand-accent">to know?</em>
              </h3>
              <div className="flex flex-col gap-2.5">
                {mockChatData.suggestedPrompts.map((prompt, idx) => (
                  <SuggestedPrompt
                    key={idx}
                    text={prompt}
                    onClick={() => { handleSubmit(prompt); }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-fg-muted">
              <Loader2 size={14} className="text-brand-accent animate-spin shrink-0" />
              <span>Reading the contract…</span>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="text-sm text-rose-800 bg-rose-500/15 border border-rose-500/30 rounded-lg p-2.5 my-1">
              {error}
            </div>
          )}
        </div>
      </div>

      {guestLimit ? (
        <div role="status" className="m-4 p-4 space-y-3 rounded-xl bg-lilac text-sm text-fg-primary">
          <p>You’ve used all 5 guest questions. Link Google to keep chatting about this contract.</p>
          <GoogleButton />
        </div>
      ) : (
        <ChatInput onSubmit={handleSubmit} isLoading={loading} />
      )}
    </div>
  );
};
