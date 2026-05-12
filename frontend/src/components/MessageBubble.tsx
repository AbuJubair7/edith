import React from 'react';
import type { Message } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface MessageBubbleProps {
  message: Message;
  userName: string;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, userName }) => {
  const isUser = message.role === 'user';
  const isStreaming = !!message.isStreaming;

  return (
    <div className={`message-row ${isUser ? 'user' : 'ai'}`} role="listitem">
      {/* Avatar */}
      <div className={`message-avatar ${isUser ? 'user' : 'ai'}`} aria-hidden="true">
        {isUser ? userName.charAt(0) : '🤖'}
      </div>

      <div className="bubble-wrapper">
        {/* Bubble — content comes directly from the message object.
            The parent (ChatPage) appends each incoming chunk via appendToLastMessage,
            so React re-renders the bubble naturally as chunks arrive. */}
        <div className="message-bubble">
          {/* ── Thinking state: before first token arrives ── */}
          {isStreaming && message.content === '' ? (
            <span className="thinking-indicator" aria-label="AI is thinking">
              <span className="thinking-icon">✦</span>
              <span className="thinking-text">Thinking</span>
              <span className="thinking-dots-anim">
                <span>.</span><span>.</span><span>.</span>
              </span>
            </span>
          ) : (
            <>
              {isUser ? (
                message.content
              ) : (
                <MarkdownRenderer content={message.content} />
              )}
              {/* Blinking cursor while chunks are still arriving */}
              {isStreaming && <span className="typing-cursor" aria-hidden="true" />}
            </>
          )}
        </div>
        {/* Timestamp */}
        <time className="msg-time" dateTime={message.timestamp.toISOString()}>
          {formatTime(message.timestamp)}
        </time>
      </div>
    </div>
  );
};

export default MessageBubble;
