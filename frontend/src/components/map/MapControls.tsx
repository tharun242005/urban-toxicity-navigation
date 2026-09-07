import { Plus, Minus, LocateFixed } from 'lucide-react';
import maplibregl from 'maplibre-gl';

export function MapControls({ map }: { map: maplibregl.Map }) {
  return (
    <div style={{
      position: 'absolute',
      right: 'var(--sp-6)',
      bottom: 'var(--sp-24)', // Above legend
      display: 'flex',
      flexDirection: 'column',
      gap: '1px',
      background: 'var(--border-default)',
      border: '1px solid var(--border-default)',
    }}>
      <button 
        onClick={() => map.zoomIn()}
        style={{
          background: 'var(--surface-overlay)',
          color: 'var(--text-primary)',
          padding: 'var(--sp-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        aria-label="Zoom in"
      >
        <Plus size={18} />
      </button>
      <button 
        onClick={() => map.zoomOut()}
        style={{
          background: 'var(--surface-overlay)',
          color: 'var(--text-primary)',
          padding: 'var(--sp-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        aria-label="Zoom out"
      >
        <Minus size={18} />
      </button>
      <button 
        onClick={() => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(pos => {
              map.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 14 });
            });
          }
        }}
        style={{
          background: 'var(--surface-overlay)',
          color: 'var(--text-primary)',
          padding: 'var(--sp-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        aria-label="Locate me"
      >
        <LocateFixed size={18} />
      </button>
    </div>
  );
}
