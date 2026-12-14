'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check } from 'lucide-react';
import styles from './ChatMessage.module.css';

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

  if (!isAssistant) {
    return (
      <div className="self-end max-w-[88%] text-[15px] leading-relaxed">
        <p className="bg-lilac text-fg-primary rounded-[18px] rounded-br-md px-4 py-2.5 whitespace-pre-wrap wrap-anywhere">
          <span className="sr-only">You said </span>{content}
        </p>
        <time dateTime={timestamp} className="block mt-1 text-right text-[11px] text-fg-muted">{formattedTime}</time>
      </div>
    );
  }

  return (
    <article aria-label="LegalGPT response" className="w-full min-w-0">
      <div className={styles.response}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            table: ({ children }) => (
              <div className="overflow-x-auto rounded-lg border border-border-default">
                <table className="w-full min-w-72 text-left text-sm">{children}</table>
              </div>
            ),
            h1: ({ children }) => <h4>{children}</h4>,
            h2: ({ children }) => <h4>{children}</h4>,
            h3: ({ children }) => <h4>{children}</h4>,
          }}
        >
          {preprocessMarkdown(content)}
        </ReactMarkdown>
      </div>
      <div className="mt-2 flex items-center gap-3 text-fg-muted">
        <button
          type="button"
          onClick={handleCopy}
          title="Copy response"
          aria-label="Copy response"
          className="flex items-center gap-1.5 -ml-1.5 p-1.5 rounded-md text-xs hover:bg-surface-elevated hover:text-fg-primary cursor-pointer"
        >
          {copied ? <Check size={14} className="text-emerald-800" /> : <Copy size={14} />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
        <time dateTime={timestamp} className="text-[11px]">{formattedTime}</time>
      </div>
    </article>
  );
};
