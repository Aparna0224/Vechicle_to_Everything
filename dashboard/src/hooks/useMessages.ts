import { useState, useEffect, useRef, useCallback } from 'react';
import type { V2XMessage } from '../types';

const API_BASE = '';

export function useMessages(pollInterval = 2000) {
  const [messages, setMessages] = useState<V2XMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const fetchMessages = useCallback(async () => {
    try {
      const resp = await fetch(`${API_BASE}/messages`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data: V2XMessage[] = await resp.json();
      setMessages(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
    intervalRef.current = setInterval(fetchMessages, pollInterval);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchMessages, pollInterval]);

  return { messages, loading, error };
}
