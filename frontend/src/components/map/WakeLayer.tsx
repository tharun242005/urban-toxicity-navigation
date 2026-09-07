import { useEffect } from 'react';
import maplibregl from 'maplibre-gl';
import { PlumeResponse } from '../../api/client';
import { wakeToLatLonRing } from '../../lib/plume';
import { routeToGeoJSON } from '../../lib/geo';

interface WakeLayerProps {
  map: maplibregl.Map;
  plume: PlumeResponse;
  visible: boolean;
}

const SOURCE_ID = 'wake-source';
const FILL_LAYER_ID = 'wake-fill-layer';
const LINE_LAYER_ID = 'wake-line-layer';

function removeWake(map: maplibregl.Map) {
  if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID);
  if (map.getLayer(LINE_LAYER_ID)) map.removeLayer(LINE_LAYER_ID);
  if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
}

export function WakeLayer({ map, plume, visible }: WakeLayerProps) {
  useEffect(() => {
    if (!map || !map.isStyleLoaded()) return;
    removeWake(map);

    const ring = wakeToLatLonRing(plume.wake);
    if (!ring) return;

    map.addSource(SOURCE_ID, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [{
          type: 'Feature',
          properties: {},
          geometry: { type: 'Polygon', coordinates: [routeToGeoJSON(ring)] },
        }],
      },
    });
    map.addLayer({
      id: FILL_LAYER_ID,
      type: 'fill',
      source: SOURCE_ID,
      layout: { visibility: visible ? 'visible' : 'none' },
      paint: { 'fill-color': '#FF7B73', 'fill-opacity': 0.15 },
    });
    map.addLayer({
      id: LINE_LAYER_ID,
      type: 'line',
      source: SOURCE_ID,
      layout: { visibility: visible ? 'visible' : 'none' },
      paint: { 'line-color': '#FF7B73', 'line-width': 2, 'line-dasharray': [2, 2] },
    });

    return () => {
      // The map can be removed or restyled before React cleans up the effect.
      if (map.isStyleLoaded()) removeWake(map);
    };
  }, [map, plume.wake, visible]);

  return null;
}
