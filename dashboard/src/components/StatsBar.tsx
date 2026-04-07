import { useEffect, useRef, useState } from 'react';
import type { V2XStats } from '../types';

interface StatsBarProps {
  stats: V2XStats;
  connected: boolean;
}

function AnimatedCounter({ value, duration = 600 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<ReturnType<typeof requestAnimationFrame>>(undefined);
  const startRef = useRef<number>(0);
  const fromRef = useRef<number>(0);
  const prevValueRef = useRef<number>(value);

  useEffect(() => {
    // On each value change, animate from the last displayed end-state
    fromRef.current = prevValueRef.current !== value ? display : fromRef.current;
    prevValueRef.current = value;
    startRef.current = Date.now();
    const startFrom = display;
    const animate = () => {
      const elapsed = Date.now() - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startFrom + (value - startFrom) * eased));
      if (progress < 1) {
        ref.current = requestAnimationFrame(animate);
      }
    };
    ref.current = requestAnimationFrame(animate);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return <span>{display.toLocaleString()}</span>;
}

export default function StatsBar({ stats, connected }: StatsBarProps) {
  const detectionRate = stats.total > 0
    ? ((stats.verified / stats.total) * 100).toFixed(1)
    : '—';

  return (
    <div className="stats-bar">
      <div className="stat-card stat-total">
        <div className="stat-icon">📡</div>
        <div className="stat-content">
          <div className="stat-value"><AnimatedCounter value={stats.total} /></div>
          <div className="stat-label">Total Messages</div>
        </div>
        <div className="stat-glow stat-glow-blue" />
      </div>

      <div className="stat-card stat-verified">
        <div className="stat-icon">✅</div>
        <div className="stat-content">
          <div className="stat-value"><AnimatedCounter value={stats.verified} /></div>
          <div className="stat-label">Verified</div>
        </div>
        <div className="stat-glow stat-glow-green" />
      </div>

      <div className="stat-card stat-tampered">
        <div className="stat-icon">🚨</div>
        <div className="stat-content">
          <div className="stat-value"><AnimatedCounter value={stats.tampered} /></div>
          <div className="stat-label">Tampered</div>
        </div>
        <div className="stat-glow stat-glow-red" />
      </div>

      <div className="stat-card stat-rate">
        <div className="stat-icon">🛡️</div>
        <div className="stat-content">
          <div className="stat-value">{detectionRate}%</div>
          <div className="stat-label">Integrity Rate</div>
        </div>
        <div className={`connection-dot ${connected ? 'connected' : 'disconnected'}`} />
        <div className="stat-glow stat-glow-purple" />
      </div>
    </div>
  );
}
