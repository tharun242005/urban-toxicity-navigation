import { useState, useEffect } from 'react';
import { RouteResponse, TransportMode } from '../api/client';
import { computeGoogleRoute, BaselineRoute } from '../api/googleRoutes';

export function useGoogleBaseline(
  response: RouteResponse | null,
  mode: TransportMode = 'cyclist'
) {
  const [loading, setLoading] = useState(false);
  const [baseline, setBaseline] = useState<BaselineRoute | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!response || !response.candidates || response.candidates.length === 0) {
      setBaseline(null);
      return;
    }

    const rec = response.candidates.find(c => c.recommended) || response.candidates[0];
    if (!rec || rec.route.length < 2) return;

    const origin = rec.route[0];
    const destination = rec.route[rec.route.length - 1];

    // Helper: Create conventional fallback from shortest candidate
    const createConventionalFallback = () => {
      // Find candidate with min distance_m
      const shortest = response.candidates.reduce((prev, curr) => 
        (curr.distance_m < prev.distance_m ? curr : prev)
      , response.candidates[0]);

      setBaseline({
        provider: 'conventional',
        label: 'CONVENTIONAL BASELINE',
        route: shortest.route,
        distance_m: shortest.distance_m,
        travel_time_s: shortest.travel_time_s
      });
    };

    const fetchBaseline = async () => {
      // Check if Google Maps is enabled
      const isGoogleEnabled = import.meta.env.VITE_GOOGLE_MAPS_ENABLED === 'true';

      if (!isGoogleEnabled) {
        createConventionalFallback();
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const googleRoute = await computeGoogleRoute(origin, destination, mode);
        setBaseline(googleRoute);
      } catch (err: any) {
        console.warn('Google Routes API failed, falling back to conventional baseline.', err);
        setError('Google comparison unavailable');
        createConventionalFallback();
      } finally {
        setLoading(false);
      }
    };

    fetchBaseline();

  }, [response, mode]);

  return { loading, baseline, error };
}
