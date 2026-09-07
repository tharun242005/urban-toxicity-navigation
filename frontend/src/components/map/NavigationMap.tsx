import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { BANGALORE_CENTER_BACKEND, toMapCoord, routeToGeoJSON, boundsFromRoute } from '../../lib/geo';
import { RouteLayer } from './RouteLayer';
import { MapControls } from './MapControls';
import { MapLegend } from './MapLegend';
import { RouteCandidate } from '../../api/client';
import { BaselineRoute } from '../../api/googleRoutes';
import { useTheme } from '../../context/ThemeProvider';

interface NavigationMapProps {
  origin: [number, number] | null;
  destination: [number, number] | null;
  candidates: RouteCandidate[];
  selectedCandidateId: string | null;
  onCandidateSelect?: (id: string) => void;
  onMapLoaded?: (map: maplibregl.Map) => void;
  isLoading: boolean;
  baseline?: BaselineRoute | null;
}

export function NavigationMap({
  origin,
  destination,
  candidates,
  selectedCandidateId,
  onCandidateSelect,
  onMapLoaded,
  isLoading,
  baseline
}: NavigationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const originMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destinationMarkerRef = useRef<maplibregl.Marker | null>(null);
  const appliedStyleRef = useRef<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const { mapStyle, theme } = useTheme();

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) return;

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

    // Capture current view
    const center = map.getCenter();
    const zoom = map.getZoom();
    const bearing = map.getBearing();
    const pitch = map.getPitch();

    map.once('style.load', () => {
      // Restore view
      map.setCenter(center);
      map.setZoom(zoom);
      map.setBearing(bearing);
      map.setPitch(pitch);
      // Signal layers to re-register
      setMapReady(true);
    });
    setMapReady(false);
    appliedStyleRef.current = mapStyle;
    map.setStyle(mapStyle);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapStyle]);

  // Update Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    // Origin marker
    if (originMarkerRef.current) {
      originMarkerRef.current.remove();
      originMarkerRef.current = null;
    }
    if (origin) {
      const el = document.createElement('div');
      el.style.width = '14px';
      el.style.height = '14px';
      el.style.backgroundColor = theme === 'dark' ? '#F2F6F3' : '#111513';
      el.style.border = `3px solid ${theme === 'dark' ? '#07110F' : '#FFFFFF'}`;
      el.style.borderRadius = '50%';
      el.style.boxShadow = '0 0 8px rgba(0,0,0,0.3)';
      originMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat(toMapCoord(origin))
        .addTo(map);
    }

    // Destination marker
    if (destinationMarkerRef.current) {
      destinationMarkerRef.current.remove();
      destinationMarkerRef.current = null;
    }
    if (destination) {
      const el = document.createElement('div');
      el.style.width = '14px';
      el.style.height = '14px';
      el.style.backgroundColor = theme === 'dark' ? '#F2F6F3' : '#111513';
      el.style.border = '3px solid #2DD4BF';
      el.style.boxShadow = '0 0 8px rgba(0,0,0,0.3)';
      destinationMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat(toMapCoord(destination))
        .addTo(map);
    }
  }, [origin, destination, mapReady, theme]);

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
    } else if (origin && destination) {
       const key = `${origin[0]},${origin[1]}-${destination[0]},${destination[1]}`;
       if (lastFitKeyRef.current !== key) {
         lastFitKeyRef.current = key;
         const bounds = boundsFromRoute([origin, destination]);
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
  }, [mapReady, candidates, selectedCandidateId, origin, destination]);


  // Baseline route layer (Google/conventional comparison)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const sourceId = 'baseline-route-source';
    const layerId = 'baseline-route-layer';

    if (!baseline) {
      if (map.getSource(sourceId)) {
        try { map.removeLayer(layerId); } catch {}
        try { map.removeSource(sourceId); } catch {}
      }
      return;
    }

    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: routeToGeoJSON(baseline.route),
        },
      }],
    };

    // Clean up old instances first (style reload may have removed them)
    if (map.getLayer(layerId)) map.removeLayer(layerId);
    if (map.getSource(sourceId)) map.removeSource(sourceId);

    map.addSource(sourceId, { type: 'geojson', data: geojson });
    map.addLayer({
      id: layerId,
      type: 'line',
      source: sourceId,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': '#FFC46B',
        'line-width': 4,
        'line-opacity': 0.7,
        'line-dasharray': [1, 2],
      },
    });
  }, [mapReady, baseline]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {isLoading && (
        <div style={{
          position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--surface-overlay)', padding: 'var(--sp-2) var(--sp-4)',
          backdropFilter: 'blur(10px)', border: '1px solid var(--border-default)',
          color: 'var(--route-safe)', fontSize: 'var(--text-sm)', letterSpacing: '0.05em',
          textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 'var(--sp-2)',
        }}>
          <div style={{ width: 12, height: 12, border: '2px solid var(--route-safe)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          Finding a lower-exposure corridor...
        </div>
      )}

      {mapRef.current && mapReady && (
        <>
          <RouteLayer
            map={mapRef.current}
            candidates={candidates}
            selectedCandidateId={selectedCandidateId}
            onSelect={onCandidateSelect ? onCandidateSelect : () => {}}
          />
          <MapControls map={mapRef.current} />
          <MapLegend />
        </>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
