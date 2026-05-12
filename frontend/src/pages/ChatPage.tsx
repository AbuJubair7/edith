import React, { useRef, useEffect, useState, KeyboardEvent, FormEvent } from 'react';
import { useChatHistory } from '../hooks/useChatHistory';
import { MessageBubble } from '../components/MessageBubble';
import { streamChatMessage, uploadFile } from '../api';
import type { Message } from '../types';

interface ChatPageProps {
  userName: string;
  onLogout: () => void;
}

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

const ChatPage: React.FC<ChatPageProps> = ({ userName, onLogout }) => {
  const { messages, addMessage, updateLastMessage, appendToLastMessage, clearHistory } = useChatHistory(userName);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-grow textarea
  const adjustTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    adjustTextarea();
    if (error) setError('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    // 1. Add the user's message immediately
    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };
    addMessage(userMsg);
    setIsLoading(true);
    setError('');

    // 2. Add an empty AI placeholder — shows thinking dots until first char typed
    const aiMsg: Message = {
      id: generateId(),
      role: 'ai',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };
    addMessage(aiMsg);

    try {
      await streamChatMessage(userName, trimmed, (chunk) => {
        // Append exactly what the network gives us, as soon as we get it
        appendToLastMessage(chunk);
      });

      // Stream successfully finished
      updateLastMessage({ isStreaming: false });
      setIsLoading(false);

    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setError(msg);
      updateLastMessage({ content: `⚠️ ${msg}`, isStreaming: false });
      setIsLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    setUploadMessage('');
    setError('');
    
    try {
      const res = await uploadFile(file);
      setUploadMessage(`✅ File '${file.name}' successfully uploaded and parsed into ${res.chunkCount} chunks.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      // Auto-hide success message after 5 seconds
      setTimeout(() => setUploadMessage(''), 5000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setError(msg);
    } finally {
      setIsUploading(false);
    }
  };


  return (
    <div className="chat-page" aria-label="Chat page">
      {/* ── Header ── */}
      <header className="chat-header">
        <div className="chat-header-left">
          <div className="chat-logo-icon" aria-hidden="true">🤖</div>
          <span className="chat-logo-name">NeuralChat</span>
          <div className="status-dot" title="Online" aria-label="AI is online" />
        </div>

        <div className="chat-header-right">
          <div className="user-pill">
            <div className="user-avatar" aria-hidden="true">{userName.charAt(0)}</div>
            <span className="user-pill-name">{userName}</span>
          </div>
          <button
            id="clear-history-btn"
            className="logout-btn"
            onClick={clearHistory}
            title="Clear chat history"
            aria-label="Clear chat history"
          >
            🗑 Clear
          </button>
          <button
            id="logout-btn"
            className="logout-btn"
            onClick={onLogout}
            aria-label="Log out"
          >
            ← Logout
          </button>
        </div>
      </header>

      {/* ── Messages ── */}
      <main
        className="chat-messages"
        role="list"
        aria-label="Conversation messages"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="chat-empty" role="status">
            <div className="empty-icon" aria-hidden="true">💬</div>
            <h2 className="empty-title">Hey, {userName}! 👋</h2>
            <p className="empty-sub">
              Ask me anything — I'm here to help. Your messages will be saved locally.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              userName={userName}
            />
          ))
        )}
        <div ref={messagesEndRef} aria-hidden="true" />
      </main>

      {/* ── Input ── */}
      <footer className="chat-input-area">
        {uploadMessage && (
          <div role="status" style={{
            marginBottom: 10,
            padding: '8px 14px',
            background: 'rgba(52, 211, 153, 0.1)',
            border: '1px solid rgba(52, 211, 153, 0.3)',
            borderRadius: 'var(--radius-md)',
            fontSize: 13,
            color: '#10b981',
          }}>
            {uploadMessage}
          </div>
        )}
        {error && (
          <div role="alert" style={{
            marginBottom: 10,
            padding: '8px 14px',
            background: 'rgba(248, 113, 113, 0.1)',
            border: '1px solid rgba(248, 113, 113, 0.3)',
            borderRadius: 'var(--radius-md)',
            fontSize: 13,
            color: '#f87171',
          }}>
            {error}
          </div>
        )}
        <form
          className="chat-input-form"
          onSubmit={handleSend}
          aria-label="Send a message"
        >
          <div className="chat-input-wrapper">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              style={{ display: 'none' }} 
              accept=".pdf,.txt"
            />
            <button
              type="button"
              className="attach-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isLoading}
              title="Upload PDF or Text file"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '8px 8px 8px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'color 0.2s ease',
              }}
              onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              {isUploading ? (
                 <span style={{ fontSize: 14 }}>⏳</span>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                </svg>
              )}
            </button>
            <textarea
              id="chat-input"
              ref={textareaRef}
              className="chat-textarea"
              placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
              aria-label="Message input"
              aria-multiline="true"
            />
          </div>
          <button
            id="send-btn"
            type="submit"
            className="send-btn"
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            title="Send (Enter)"
          >
            {isLoading ? (
              <span style={{ fontSize: 14 }}>⏳</span>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </form>
        <p className="input-hint">Enter to send · Shift+Enter for new line</p>
      </footer>
    </div>
  );
};

export default ChatPage;
