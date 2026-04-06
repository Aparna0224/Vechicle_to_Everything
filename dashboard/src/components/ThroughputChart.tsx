import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { V2XMessage } from '../types';

interface ThroughputChartProps {
  messages: V2XMessage[];
}

interface ChartDataPoint {
  block: number;
  verified: number;
  tampered: number;
  total: number;
}

export default function ThroughputChart({ messages }: ThroughputChartProps) {
  const chartData = useMemo(() => {
    if (messages.length === 0) return [];

    // Group messages by block number
    const blocks = new Map<number, { verified: number; tampered: number }>();
    for (const msg of messages) {
      const entry = blocks.get(msg.blockNum) || { verified: 0, tampered: 0 };
      if (msg.verified) entry.verified++;
      else entry.tampered++;
      blocks.set(msg.blockNum, entry);
    }

    const sorted = Array.from(blocks.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([block, data]): ChartDataPoint => ({
        block,
        verified: data.verified,
        tampered: data.tampered,
        total: data.verified + data.tampered,
      }));

    return sorted;
  }, [messages]);

  return (
    <div className="chart-panel">
      <div className="panel-header">
        <h2>📊 Message Throughput</h2>
        <span className="feed-count">by block number</span>
      </div>
      <div className="chart-container">
        {chartData.length === 0 ? (
          <div className="chart-empty">
            <p>Waiting for blockchain data...</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVerified" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorTampered" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff4466" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ff4466" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a3e" />
              <XAxis
                dataKey="block"
                stroke="#555"
                fontSize={11}
                tickFormatter={(v) => `#${v}`}
              />
              <YAxis stroke="#555" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#12122a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                labelFormatter={(v) => `Block #${v}`}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#aaa', paddingTop: '10px' }}
              />
              <Area
                type="monotone"
                dataKey="verified"
                name="Verified"
                stroke="#00ff88"
                strokeWidth={2}
                fill="url(#colorVerified)"
              />
              <Area
                type="monotone"
                dataKey="tampered"
                name="Tampered"
                stroke="#ff4466"
                strokeWidth={2}
                fill="url(#colorTampered)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
