import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { BANGALORE_CENTER_BACKEND, toMapCoord, boundsFromRoute } from '../../lib/geo';
import { PlumeResponse, RouteCandidate } from '../../api/client';
import { PollutionLayer } from '../map/PollutionLayer';
import { WakeLayer } from '../map/WakeLayer';
import { RouteLayer } from '../map/RouteLayer';
import { MapControls } from '../map/MapControls';
import { useTheme } from '../../context/ThemeProvider';

interface LiveAirMapProps {
  plume: PlumeResponse | null;
  candidates: RouteCandidate[];
  selectedCandidateId: string | null;
  onMapLoaded?: (map: maplibregl.Map) => void;
}

export function LiveAirMap({ plume, candidates, selectedCandidateId, onMapLoaded }: LiveAirMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const appliedStyleRef = useRef<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const { mapStyle } = useTheme();

  const [showPollution, setShowPollution] = useState(true);
  const [showWake, setShowWake] = useState(true);
  const [showRoute, setShowRoute] = useState(true);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: mapStyle,
      center: toMapCoord(BANGALORE_CENTER_BACKEND),
      zoom: 12,
      attributionControl: {},
    });

    mapRef.current = map;
    appliedStyleRef.current = mapStyle;

    map.on('load', () => {
      setMapReady(true);
      if (onMapLoaded) onMapLoaded(map);
    });

    const handleFlyTo = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.center) {
        map.flyTo({
          center: customEvent.detail.center,
          zoom: customEvent.detail.zoom || 14,
          essential: true
        });
      }
    };
    window.addEventListener('map-fly-to', handleFlyTo);

    return () => {
      window.removeEventListener('map-fly-to', handleFlyTo);
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme change: swap style, preserve view, re-signal readiness
  useEffect(() => {
    const map = mapRef.current;
    if (!map || appliedStyleRef.current === mapStyle) return;

    const center = map.getCenter();
    const zoom = map.getZoom();
    const bearing = map.getBearing();
    const pitch = map.getPitch();

    map.once('style.load', () => {
      map.setCenter(center);
      map.setZoom(zoom);
      map.setBearing(bearing);
      map.setPitch(pitch);
      setMapReady(true);
    });
    setMapReady(false);
    appliedStyleRef.current = mapStyle;
    map.setStyle(mapStyle);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapStyle]);

  // Auto-fit camera once per journey payload
  const lastFitKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const map = mapRef.current;
    
    if (candidates && candidates.length > 0) {
      const candidateId = selectedCandidateId || candidates[0].id;
      if (lastFitKeyRef.current !== candidateId) {
        lastFitKeyRef.current = candidateId;
        const candidate = candidates.find(c => c.id === candidateId) || candidates[0];
        let geometryToFit = candidate.route;
        if (candidate.edge_geometries && candidate.edge_geometries.length > 0) {
          geometryToFit = candidate.edge_geometries.flat() as [number, number][];
        }
        const bounds = boundsFromRoute(geometryToFit);
        if (bounds) {
          const isMobile = window.innerWidth <= 768;
          map.fitBounds(bounds, {
            padding: isMobile
              ? { top: 50, bottom: Math.min(window.innerHeight * 0.5, 400), left: 50, right: 50 }
              : { top: 100, bottom: 100, left: Math.min(window.innerWidth * 0.35, 450), right: 100 },
            duration: 700
          });
        }
      }
    }
  }, [mapReady, candidates, selectedCandidateId]);

  // Route layer visibility control (since RouteLayer handles its own layers)
  useEffect(() => {
    const map = mapRef.current;
    if (map && mapReady) {
      try {
        if (map.getLayer('route-layer-color')) map.setLayoutProperty('route-layer-color', 'visibility', showRoute ? 'visible' : 'none');
        if (map.getLayer('route-layer-hit')) map.setLayoutProperty('route-layer-hit', 'visibility', showRoute ? 'visible' : 'none');
      } catch {}
    }
  }, [showRoute, mapReady]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {mapReady && plume && (
        <>
          <PollutionLayer map={mapRef.current!} plume={plume} visible={showPollution} />
          <WakeLayer map={mapRef.current!} plume={plume} visible={showWake} />
        </>
      )}

      {/* Layer order: base -> pollution -> wake -> route */}
      {mapReady && candidates.length > 0 && (
        <RouteLayer 
          map={mapRef.current!} 
          candidates={candidates} 
          selectedCandidateId={selectedCandidateId} 
          onSelect={() => {}} 
        />
      )}

      {mapReady && (
        <>
          <MapControls map={mapRef.current!} />

          <div style={{
            position: 'absolute', right: 'var(--sp-6)', top: 'var(--sp-6)',
            background: 'var(--surface-overlay)', border: '1px solid var(--border-default)',
            padding: 'var(--sp-3)', backdropFilter: 'blur(20px)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)',
            zIndex: 20
          }}>
            <div style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 'var(--sp-1)' }}>Layers</div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--text-sm)', cursor: 'pointer', color: 'var(--text-primary)' }}>
              <input type="checkbox" checked={showPollution} onChange={e => setShowPollution(e.target.checked)} /> Pollution
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--text-sm)', cursor: 'pointer', color: 'var(--text-primary)' }}>
              <input type="checkbox" checked={showWake} onChange={e => setShowWake(e.target.checked)} /> Predicted Wake
            </label>
            {candidates.length > 0 && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--text-sm)', cursor: 'pointer', color: 'var(--text-primary)' }}>
                <input type="checkbox" checked={showRoute} onChange={e => setShowRoute(e.target.checked)} /> Current Route
              </label>
            )}
          </div>
        </>
      )}
    </div>
  );
}
