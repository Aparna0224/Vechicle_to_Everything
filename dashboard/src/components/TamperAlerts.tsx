import { useMemo } from 'react';
import type { V2XMessage } from '../types';

interface TamperAlertsProps {
  messages: V2XMessage[];
}

export default function TamperAlerts({ messages }: TamperAlertsProps) {
  const tampered = useMemo(
    () => messages.filter((m) => !m.verified).reverse(),
    [messages]
  );

  return (
    <div className="alerts-panel">
      <div className="panel-header">
        <h2>⚠️ Tamper Alerts</h2>
        <span className={`alert-count ${tampered.length > 0 ? 'alert-active' : ''}`}>
          {tampered.length} alerts
        </span>
      </div>
      <div className="alerts-scroll">
        {tampered.length === 0 ? (
          <div className="no-alerts">
            <div className="no-alerts-icon">🛡️</div>
            <p>No tampering detected</p>
            <p className="no-alerts-sub">All messages verified on-chain</p>
          </div>
        ) : (
          tampered.map((msg) => (
            <div key={msg.index} className="alert-card alert-enter">
              <div className="alert-header">
                <span className="alert-type">
                  {msg.eventType === 'emergency_brake' ? '🔨 FORGE' :
                   msg.nonce && tampered.filter(t => t.nonce === msg.nonce).length > 1 ? '🔄 REPLAY' :
                   '🕵️ MITM'}
                </span>
                <span className="alert-time">
                  Block #{msg.blockNum}
                </span>
              </div>
              <div className="alert-body">
                <div className="alert-detail">
                  <span className="alert-label">Vehicle:</span>
                  <span className="alert-value">{msg.vehicleId}</span>
                </div>
                <div className="alert-detail">
                  <span className="alert-label">Event:</span>
                  <span className="alert-value">{msg.eventType.replace(/_/g, ' ')}</span>
                </div>
                <div className="alert-detail">
                  <span className="alert-label">GPS:</span>
                  <span className="alert-value">{msg.gps}</span>
                </div>
                <div className="alert-hash">
                  Hash: {msg.msgHash.slice(0, 18)}...
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
