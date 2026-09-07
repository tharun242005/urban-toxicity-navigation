import { useEffect } from 'react';
import maplibregl from 'maplibre-gl';
import { PlumeResponse } from '../../api/client';
import { toMapCoord } from '../../lib/geo';

interface PollutionLayerProps {
  map: maplibregl.Map;
  plume: PlumeResponse;
  visible: boolean;
}

export function PollutionLayer({ map, plume, visible }: PollutionLayerProps) {
  const sourceId = 'pollution-source';
  const layerId = 'pollution-layer';

  useEffect(() => {
    if (!map || !map.isStyleLoaded()) return;

    // Convert edges to a single GeoJSON FeatureCollection
    const features = plume.edges.map(edge => ({
      type: 'Feature' as const,
      properties: {
        toxicity: edge.toxicity,
      },
      geometry: {
        type: 'Point' as const,
        coordinates: toMapCoord([edge.lat, edge.lon])
      }
    }));

    const geojson: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features
    };

    // Layer/source registration is idempotent across Strict Mode and style loads.
    if (map.getLayer(layerId)) map.removeLayer(layerId);
    if (map.getSource(sourceId)) map.removeSource(sourceId);

    map.addSource(sourceId, {
      type: 'geojson',
      data: geojson
    });

    map.addLayer({
      id: layerId,
      type: 'circle',
      source: sourceId,
      layout: {
        'visibility': visible ? 'visible' : 'none'
      },
      paint: {
        'circle-radius': [
          'interpolate', ['linear'], ['zoom'],
          10, 2,
          14, 6,
          18, 12
        ],
        'circle-opacity': 0.8,
        'circle-blur': 0.5,
        'circle-color': [
          'interpolate',
          ['linear'],
          ['get', 'toxicity'],
          0, 'transparent',
          10, '#0891B2', // Adjusting for better visibility in both themes
          30, '#0FA87A',
          60, '#D97706',
          100, '#DC2626',
          150, '#991B1B'
        ]
      }
    });

    return () => {
      if (!map.isStyleLoaded()) return;
      if (map.getLayer(layerId)) map.removeLayer(layerId);
      if (map.getSource(sourceId)) map.removeSource(sourceId);
    };
  }, [map, plume, visible]);

  // Handle visibility toggle
  useEffect(() => {
    if (map && map.getLayer(layerId)) {
      try {
        map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
      } catch {}
    }
  }, [map, visible]);

  return null;
}
