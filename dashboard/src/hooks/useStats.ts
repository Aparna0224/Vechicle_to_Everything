import { useState, useEffect, useRef, useCallback } from 'react';
import type { V2XStats } from '../types';

const API_BASE = '';

export function useStats(pollInterval = 2000) {
  const [stats, setStats] = useState<V2XStats>({ total: 0, verified: 0, tampered: 0 });
  const [connected, setConnected] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const fetchStats = useCallback(async () => {
    try {
      const resp = await fetch(`${API_BASE}/stats`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data: V2XStats = await resp.json();
      setStats(data);
      setConnected(true);
    } catch {
      setConnected(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    intervalRef.current = setInterval(fetchStats, pollInterval);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchStats, pollInterval]);

  return { stats, connected };
}
