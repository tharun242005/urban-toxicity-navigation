import { ArrowUpDown } from 'lucide-react';
import { LocationInput } from './LocationInput';
import { ModeSelector } from './ModeSelector';
import { TransportMode, RouteRequest } from '../../api/client';
import { useJourneyContext } from '../../context/JourneyContext';

interface RoutePlannerProps {
  onPlanRoute: (request: RouteRequest) => void;
  onLocationSelect?: (lat: number, lon: number) => void;
  isLoading: boolean;
  error: string | null;
}

export function RoutePlanner({ onPlanRoute, onLocationSelect, isLoading, error }: RoutePlannerProps) {
  const { routing, setOrigin, setDestination, setMode } = useJourneyContext();
  const { origin, destination, mode } = routing;

  const handleOriginChange = (val: { display_name: string; lat: number; lon: number } | null) => {
    setOrigin(val);
    if (val && onLocationSelect) onLocationSelect(val.lat, val.lon);
  };

  const handleDestinationChange = (val: { display_name: string; lat: number; lon: number } | null) => {
    setDestination(val);
    if (val && onLocationSelect) onLocationSelect(val.lat, val.lon);
  };

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handlePlan = () => {
    if (!origin || !destination) return;
    onPlanRoute({
      origin: [origin.lat, origin.lon],
      destination: [destination.lat, destination.lon],
      mode,
      route_model: 'stpignn'
    });
  };

  const isReady = origin !== null && destination !== null;

  return (
    <div style={{
      background: 'var(--surface-overlay)',
      border: '1px solid var(--border-default)',
      backdropFilter: 'blur(20px)',
      padding: 'var(--sp-6)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--sp-6)'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)', position: 'relative' }}>
        <LocationInput label="From" value={origin} onChange={handleOriginChange} placeholder="Starting point..." />
        
        <button 
          onClick={handleSwap}
          style={{
            position: 'absolute', top: '50%', right: 'var(--sp-2)', transform: 'translateY(-50%)',
            background: 'var(--surface-deep)', border: '1px solid var(--border-default)',
            width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-secondary)', zIndex: 5
          }}
          aria-label="Swap origin and destination"
        >
          <ArrowUpDown size={14} />
        </button>

        <LocationInput label="To" value={destination} onChange={handleDestinationChange} placeholder="Destination..." />
      </div>

      <ModeSelector value={mode} onChange={setMode} />

      {error && (
        <div style={{ padding: 'var(--sp-3)', background: 'var(--high-risk-dim)', border: '1px solid var(--high-risk)', color: 'var(--high-risk)', fontSize: 'var(--text-sm)' }}>
          {error}
        </div>
      )}

      <button
        onClick={handlePlan}
        disabled={!isReady || isLoading}
        style={{
          padding: 'var(--sp-4)',
          background: isReady ? 'var(--route-safe)' : 'var(--border-default)',
          color: 'var(--ink)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          fontWeight: 600,
          fontSize: 'var(--text-sm)',
          opacity: isLoading ? 0.7 : 1,
          cursor: isReady && !isLoading ? 'pointer' : 'not-allowed',
          marginTop: 'var(--sp-2)'
        }}
      >
        {isLoading ? 'Planning...' : 'Plan Safer Route'}
      </button>
    </div>
  );
}
