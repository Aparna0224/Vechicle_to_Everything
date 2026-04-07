import { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import type { V2XMessage } from '../types';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  messages: V2XMessage[];
}

function parseGps(gps: string): [number, number] | null {
  const parts = gps.split(',').map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return [parts[0], parts[1]];
  }
  return null;
}

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      map.fitBounds(positions, { padding: [40, 40], maxZoom: 14 });
    }
  }, [map, positions]);
  return null;
}

export default function MapView({ messages }: MapViewProps) {
  // Get latest message per vehicle for marker positions
  const vehiclePositions = useMemo(() => {
    const latest = new Map<string, V2XMessage>();
    for (const msg of messages) {
      latest.set(msg.vehicleId, msg);
    }
    return Array.from(latest.values());
  }, [messages]);

  const positions = vehiclePositions
    .map(m => parseGps(m.gps))
    .filter((p): p is [number, number] => p !== null);

  const defaultCenter: [number, number] = [13.0827, 80.2707]; // Chennai

  return (
    <div className="map-panel">
      <div className="panel-header">
        <h2>🗺️ Vehicle Positions</h2>
        <span className="feed-count">{vehiclePositions.length} vehicles</span>
      </div>
      <div className="map-container">
        <MapContainer
          center={defaultCenter}
          zoom={11}
          style={{ height: '100%', width: '100%', borderRadius: '12px' }}
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <FitBounds positions={positions} />
          {vehiclePositions.map((msg) => {
            const pos = parseGps(msg.gps);
            if (!pos) return null;
            return (
              <CircleMarker
                key={msg.vehicleId}
                center={pos}
                radius={10}
                pathOptions={{
                  color: msg.verified ? '#00ff88' : '#ff4466',
                  fillColor: msg.verified ? '#00ff8866' : '#ff446666',
                  fillOpacity: 0.8,
                  weight: 2,
                }}
              >
                <Popup>
                  <div style={{ color: '#111', fontFamily: 'monospace', fontSize: '12px' }}>
                    <strong>{msg.vehicleId}</strong><br />
                    Speed: {msg.speed} km/h<br />
                    Event: {msg.eventType}<br />
                    GPS: {msg.gps}<br />
                    Status: {msg.verified ? '✅ Verified' : '❌ Tampered'}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
