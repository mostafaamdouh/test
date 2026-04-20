import { useState, useCallback, useRef } from 'react';
import { chatApi } from '../services/api';
import type { Message } from '../types';

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionIdRef = useRef<string>(`session_${Date.now()}`);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await chatApi.sendMessage(content, sessionIdRef.current);
      const assistantMessage: Message = {
        id: response.id || `msg_${Date.now()}_resp`,
        role: 'assistant',
        content: response.content,
        timestamp: new Date(response.timestamp),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setError('Failed to get a response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    sessionIdRef.current = `session_${Date.now()}`;
  }, []);

  return { messages, isLoading, error, sendMessage, clearMessages };
}
