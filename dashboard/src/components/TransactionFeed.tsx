import { useEffect, useRef } from 'react';
import type { V2XMessage } from '../types';

interface TransactionFeedProps {
  messages: V2XMessage[];
}

function formatTime(timestamp: number): string {
  if (!timestamp) return '—';
  const d = new Date(timestamp * 1000);
  return d.toLocaleTimeString('en-IN', { hour12: false });
}

function getEventBadgeClass(eventType: string): string {
  switch (eventType) {
    case 'emergency_brake': return 'badge-danger';
    case 'speed_alert': return 'badge-warning';
    case 'pedestrian_detected': return 'badge-info';
    case 'lane_change': return 'badge-accent';
    default: return 'badge-normal';
  }
}

export default function TransactionFeed({ messages }: TransactionFeedProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sorted = [...messages].reverse(); // newest first

  return (
    <div className="feed-panel">
      <div className="panel-header">
        <h2>📋 Live Transaction Feed</h2>
        <span className="feed-count">{messages.length} transactions</span>
      </div>
      <div className="feed-scroll" ref={scrollRef}>
        <table className="feed-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Vehicle</th>
              <th>Event</th>
              <th>Speed</th>
              <th>GPS</th>
              <th>Time</th>
              <th>Block</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty-row">
                  Waiting for V2X messages...
                </td>
              </tr>
            ) : (
              sorted.map((msg) => (
                <tr
                  key={msg.index}
                  className={`feed-row ${msg.verified ? 'row-verified' : 'row-tampered'} feed-row-enter`}
                >
                  <td className="cell-index">{msg.index}</td>
                  <td className="cell-vehicle">
                    <span className="vehicle-badge">{msg.vehicleId}</span>
                  </td>
                  <td>
                    <span className={`event-badge ${getEventBadgeClass(msg.eventType)}`}>
                      {msg.eventType.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="cell-speed">{msg.speed} km/h</td>
                  <td className="cell-gps">{msg.gps}</td>
                  <td className="cell-time">{formatTime(msg.timestamp)}</td>
                  <td className="cell-block">#{msg.blockNum}</td>
                  <td className="cell-status">
                    {msg.verified ? (
                      <span className="status-verified">✅ Verified</span>
                    ) : (
                      <span className="status-tampered">❌ Tampered</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
