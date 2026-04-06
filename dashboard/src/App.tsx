import StatsBar from './components/StatsBar';
import TransactionFeed from './components/TransactionFeed';
import MapView from './components/MapView';
import TamperAlerts from './components/TamperAlerts';
import ThroughputChart from './components/ThroughputChart';
import { useMessages } from './hooks/useMessages';
import { useStats } from './hooks/useStats';
import './index.css';

function App() {
  const { messages, loading } = useMessages(2000);
  const { stats, connected } = useStats(2000);

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-left">
          <div className="logo-icon">🔗</div>
          <div>
            <h1>V2X Blockchain Security</h1>
            <p className="header-subtitle">Real-time Vehicle-to-Everything Integrity Monitor</p>
          </div>
        </div>
        <div className="header-right">
          <div className={`connection-status ${connected ? 'status-online' : 'status-offline'}`}>
            <span className="status-dot" />
            <span>{connected ? 'Chain Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </header>

      {/* ── Stats Bar ── */}
      <StatsBar stats={stats} connected={connected} />

      {/* ── Main Grid ── */}
      <main className="main-grid">
        <div className="grid-left">
          <TransactionFeed messages={messages} />
          <ThroughputChart messages={messages} />
        </div>
        <div className="grid-right">
          <MapView messages={messages} />
          <TamperAlerts messages={messages} />
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        <p>Blockchain V2X Security Dashboard • Ethereum / Ganache Testnet • {new Date().getFullYear()}</p>
      </footer>

      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
          <p>Connecting to blockchain...</p>
        </div>
      )}
    </div>
  );
}

export default App;
