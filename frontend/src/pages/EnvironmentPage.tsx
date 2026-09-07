import { usePlumeStream } from '../hooks/usePlumeStream';
import { LiveAirMap } from '../components/environment/LiveAirMap';
import { AirPulse } from '../components/environment/AirPulse';
import { PollutionLegend } from '../components/environment/PollutionLegend';
import { WakeAlert } from '../components/environment/WakeAlert';
import { AgentSim } from '../components/AgentSim';
import { useEffect, useState, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { useJourneyContext } from '../context/JourneyContext';
import { MapErrorBoundary } from '../components/common/MapErrorBoundary';

export function EnvironmentPage() {
  const { data: plume, loading, error, lastUpdated } = usePlumeStream();
  
  const [mapInstance, setMapInstance] = useState<maplibregl.Map | null>(null);

  const { routing, equilibrium } = useJourneyContext();
  const currentData = equilibrium.result || routing.data;
  
  return (
    <div style={{ 
      display: 'flex', 
      flex: 1, 
      width: '100%', 
      minHeight: 0,
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* MAP LAYER (Background) */}
      <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
        <MapErrorBoundary>
          <LiveAirMap 
            plume={plume} 
            candidates={currentData?.candidates || []}
            selectedCandidateId={routing.selectedCandidateId || currentData?.stable_corridor_id || null}
            onMapLoaded={setMapInstance} 
          />
        </MapErrorBoundary>
      </div>

      {/* FLOATING UI PANEL */}
      <div 
        className="environment-panel-container"
        style={{ 
          position: 'absolute',
          top: 'var(--sp-6)',
          left: 'var(--sp-6)',
          width: 'clamp(320px, 30vw, 420px)',
          maxHeight: 'calc(100dvh - var(--sp-12) - 80px)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)',
          overflowY: 'auto',
          pointerEvents: 'none'
        }}
      >
        <div style={{ pointerEvents: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <AirPulse plume={plume} lastUpdated={lastUpdated} />
          {currentData && <AgentSim map={mapInstance} />}
          {plume && <WakeAlert plume={plume} />}
          <PollutionLegend />
        </div>

        {/* Loading / Error States */}
        {loading && !plume && !error && (
          <div style={{ pointerEvents: 'auto', background: 'var(--surface-overlay)', padding: 'var(--sp-3) var(--sp-6)', backdropFilter: 'blur(20px)', border: '1px solid var(--border-default)' }}>
            Loading live environment...
          </div>
        )}
        {error && !plume && (
          <div style={{ pointerEvents: 'auto', background: 'var(--high-risk-dim)', color: 'var(--high-risk)', border: '1px solid var(--high-risk)', padding: 'var(--sp-3) var(--sp-6)' }}>
            {error}
          </div>
        )}
      </div>

      <style>{`
        .environment-panel-container::-webkit-scrollbar {
          width: 0px;
          background: transparent;
        }
        @media (max-width: 768px) {
          .environment-panel-container {
            top: auto !important;
            bottom: 0 !important;
            left: 0 !important;
            right: 0 !important;
            width: 100% !important;
            max-height: 50dvh !important;
            background: transparent;
            padding: var(--sp-4);
          }
        }
      `}</style>
    </div>
  );
}
