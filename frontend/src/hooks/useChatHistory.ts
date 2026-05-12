import { useState, useEffect, useCallback } from 'react';
import type { Message } from '../types';

const STORAGE_KEY = 'ai_chat_history';

interface StoredHistory {
  [name: string]: Array<Omit<Message, 'timestamp'> & { timestamp: string }>;
}

export function useChatHistory(userName: string) {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const all: StoredHistory = JSON.parse(raw);
      const userMsgs = all[userName] ?? [];
      return userMsgs.map((m) => ({ ...m, timestamp: new Date(m.timestamp) }));
    } catch {
      return [];
    }
  });

  // Persist whenever messages change
  useEffect(() => {
    if (!userName) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const all: StoredHistory = raw ? JSON.parse(raw) : {};
      all[userName] = messages.map((m) => ({
        ...m,
        timestamp: m.timestamp.toISOString(),
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      // silently fail
    }
  }, [messages, userName]);

  const addMessage = useCallback((msg: Message) => {
    setMessages((prev) => [...prev, msg]);
  }, []);

  const updateLastMessage = useCallback((patch: Partial<Message>) => {
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      next[next.length - 1] = { ...next[next.length - 1], ...patch };
      return next;
    });
  }, []);

  // Append a chunk of text to the last message's content (used for real streaming)
  const appendToLastMessage = useCallback((chunk: string) => {
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const next = [...prev];
      const last = next[next.length - 1];
      next[next.length - 1] = { ...last, content: last.content + chunk };
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setMessages([]);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const all: StoredHistory = JSON.parse(raw);
      delete all[userName];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {}
  }, [userName]);

  return { messages, setMessages, addMessage, updateLastMessage, appendToLastMessage, clearHistory };
}
