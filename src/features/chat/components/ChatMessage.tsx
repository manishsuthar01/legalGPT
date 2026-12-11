'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Scale, User } from 'lucide-react';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at?: string;
}

function preprocessMarkdown(raw: string): string {
  if (!raw) return '';
  let text = raw.replace(/\\n/g, '\n');
  text = text.replace(/\|\s*\|\s*/g, '|\n| ');
  return text;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ role, content, timestamp }) => {
  const isAssistant = role === 'assistant';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const formattedTime = timestamp
    ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className={`flex flex-col mb-3 w-full ${isAssistant ? 'items-start' : 'items-end'}`}>
      <div
        className={`flex items-start gap-2.5 w-full ${
          isAssistant ? 'flex-row max-w-full' : 'flex-row-reverse max-w-[88%]'
        }`}
      >
        {/* Avatar */}
        {isAssistant ? (
          <div className="w-6 h-6 rounded-md bg-brand-primary/15 border border-brand-primary/30 shrink-0 flex items-center justify-center mt-1">
            <Scale className="w-3.5 h-3.5 text-brand-accent" />
          </div>
        ) : (
          <div className="w-6 h-6 rounded-md bg-border-default border border-border-default shrink-0 flex items-center justify-center text-fg-secondary mt-1">
            <User className="w-3.5 h-3.5" />
          </div>
        )}

        {/* Message Bubble */}
        <div
          className={`flex-1 min-w-0 rounded-xl text-xs leading-relaxed ${
            isAssistant
              ? 'bg-surface-base border border-border-default text-fg-primary p-3.5 sm:p-4 shadow-xs'
              : 'bg-lilac border border-lilac-line text-ink px-3.5 py-2.5 shadow-xs'
          }`}
        >
          {isAssistant ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-border-default mb-2 select-none">
                <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-fg-secondary">
                  LegalGPT Analysis
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[10px] font-sans text-fg-secondary hover:text-fg-primary transition-colors cursor-pointer"
                  title="Copy response"
                >
                  {copied ? (
                    <>
                      <Check size={11} className="text-emerald-800" />
                      <span className="text-emerald-800">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={11} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs space-y-2 select-text leading-relaxed">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: ({ ...props }) => (
                      <div className="my-2.5 w-full overflow-x-auto rounded border border-border-default bg-canvas">
                        <table className="w-full text-left text-xs border-collapse min-w-[320px]" {...props} />
                      </div>
                    ),
                    thead: ({ ...props }) => (
                      <thead className="bg-surface-elevated text-fg-primary font-semibold border-b border-border-default" {...props} />
                    ),
                    th: ({ ...props }) => (
                      <th className="px-3 py-2 font-semibold text-fg-primary text-[10px] uppercase font-sans border-r border-border-default last:border-r-0" {...props} />
                    ),
                    td: ({ ...props }) => (
                      <td className="px-3 py-2 border-t border-border-default border-r border-border-default last:border-r-0 text-fg-secondary align-top" {...props} />
                    ),
                    h1: ({ ...props }) => (
                      <h4 className="text-xs font-semibold text-fg-primary mt-3 mb-1 first:mt-0 font-sans uppercase tracking-wider" {...props} />
                    ),
                    h2: ({ ...props }) => (
                      <h4 className="text-xs font-semibold text-fg-primary mt-2 mb-1 first:mt-0" {...props} />
                    ),
                    h3: ({ ...props }) => (
                      <h5 className="text-[11px] font-semibold text-brand-accent mt-2 mb-1 first:mt-0 font-sans" {...props} />
                    ),
                    p: ({ ...props }) => (
                      <p className="mb-1.5 last:mb-0 leading-relaxed text-fg-secondary" {...props} />
                    ),
                    ul: ({ ...props }) => (
                      <ul className="my-1.5 ml-3.5 list-disc space-y-1 text-fg-secondary" {...props} />
                    ),
                    ol: ({ ...props }) => (
                      <ol className="my-1.5 ml-3.5 list-decimal space-y-1 text-fg-secondary" {...props} />
                    ),
                    blockquote: ({ ...props }) => (
                      <blockquote className="border-l-2 border-brand-accent pl-3 my-2 text-fg-secondary italic font-legal-clause bg-canvas py-1 rounded-r" {...props} />
                    ),
                    code: ({ ...props }) => (
                      <code className="bg-canvas text-emerald-800 px-1.5 py-0.5 rounded text-[11px] font-mono border border-border-default" {...props} />
                    ),
                  }}
                >
                  {preprocessMarkdown(content)}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{content}</p>
          )}

          {isAssistant ? (
            <div className="mt-2.5 pt-2 border-t border-border-default/70 flex items-center justify-between gap-2 text-[9.5px] text-fg-muted">
              <span>LegalGPT uses third-party AI APIs and can make mistakes. Verify important information.</span>
              {formattedTime && (
                <span className="font-sans shrink-0">{formattedTime}</span>
              )}
            </div>
          ) : (
            formattedTime && (
              <div className="mt-1.5 text-[9px] font-sans text-fg-muted text-right">
                {formattedTime}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );

};
