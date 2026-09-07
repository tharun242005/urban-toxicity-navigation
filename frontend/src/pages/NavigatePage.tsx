import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RoutePlanner } from '../components/routing/RoutePlanner';
import { NavigationMap } from '../components/map/NavigationMap';
import { RouteResultPanel } from '../components/routing/RouteResultPanel';
import { useRouteResult } from '../hooks/useRouteResult';
import { useMapState } from '../hooks/useMapState';
import { RouteRequest } from '../api/client';
import { MapErrorBoundary } from '../components/common/MapErrorBoundary';

export function NavigatePage() {
  const { fetchRoute, data, loading, error, origin, destination, selectedCandidateId, setSelectedCandidateId } = useRouteResult();
  const { setMap, fitToRoute } = useMapState();

  const handleMapLoaded = (map: maplibregl.Map) => {
    setMap(map);
    if (data && selectedCandidateId) {
      const candidate = data.candidates.find(c => c.id === selectedCandidateId);
      if (candidate) fitToRoute(candidate.route);
    } else if (data && data.route) {
      fitToRoute(data.route);
    }
  };

  const handlePlanRoute = async (request: RouteRequest) => {
    // Clear selected candidate before new request
    setSelectedCandidateId(null);
    
    const response = await fetchRoute(request);
    if (response) {
      setSelectedCandidateId(response.stable_corridor_id);
      
      // Try to find the recommended route path
      const recommended = response.candidates.find(c => c.id === response.stable_corridor_id);
      if (recommended) {
        fitToRoute(recommended.route);
      } else if (response.route) {
        fitToRoute(response.route);
      }
    }
  };

  const handleCandidateSelect = (id: string) => {
    setSelectedCandidateId(id);
    if (data) {
      const candidate = data.candidates.find(c => c.id === id);
      if (candidate) {
        fitToRoute(candidate.route);
      }
    }
  };

  const handleLocationSelect = (lat: number, lon: number) => {
    // Immediately pan map to selected location
    // @ts-ignore
    window.dispatchEvent(new CustomEvent('map-fly-to', { detail: { center: [lon, lat], zoom: 14 } }));
  };

  // Storage is handled securely inside useRouteResult hook
  return (
    <div style={{ 
      display: 'flex', 
      flex: 1, 
      width: '100%', 
      minHeight: 0,
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Map Area (Full screen) */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <MapErrorBoundary>
          <NavigationMap 
            origin={origin ? [origin.lat, origin.lon] : null}
            destination={destination ? [destination.lat, destination.lon] : null}
            candidates={data?.candidates || []}
            selectedCandidateId={selectedCandidateId}
            onCandidateSelect={handleCandidateSelect}
            onMapLoaded={handleMapLoaded}
            isLoading={loading}
          />
        </MapErrorBoundary>
      </div>

      {/* Floating Planner Panel Container */}
      <div 
        className="planner-container"
        style={{
          position: 'absolute',
          top: 'var(--sp-6)',
          left: 'var(--sp-6)',
          width: 'clamp(320px, 30vw, 420px)',
          maxHeight: 'calc(100dvh - var(--sp-12) - 80px)', // Account for TopNav
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--sp-4)',
          zIndex: 10,
          overflowY: 'auto',
          pointerEvents: 'none' // Let clicks pass through empty space
        }}
      >
        <div style={{ pointerEvents: 'auto', display: 'flex', flexDirection: 'column' }}>
          <RoutePlanner 
            onPlanRoute={handlePlanRoute} 
            onLocationSelect={handleLocationSelect}
            isLoading={loading} 
            error={error} 
          />
        </div>
        
        {data && (
          <div style={{ pointerEvents: 'auto', flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
            <RouteResultPanel 
              response={data} 
              selectedCandidateId={selectedCandidateId}
              onCandidateSelect={handleCandidateSelect}
            />
            <Link 
              to="/insights"
              style={{
                display: 'block',
                background: 'var(--ink)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-default)',
                padding: 'var(--sp-4)',
                textAlign: 'center',
                textDecoration: 'none',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                backdropFilter: 'blur(20px)'
              }}
            >
              View journey insights →
            </Link>
          </div>
        )}
      </div>

      <style>{`
        /* Hide scrollbar for cleaner UI */
        .planner-container::-webkit-scrollbar {
          width: 0px;
          background: transparent;
        }
        @media (max-width: 768px) {
          .planner-container {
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
