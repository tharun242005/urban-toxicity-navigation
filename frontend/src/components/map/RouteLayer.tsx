import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { RouteCandidate } from '../../api/client';
import { routeToGeoJSON } from '../../lib/geo';

interface RouteLayerProps {
  map: maplibregl.Map;
  candidates: RouteCandidate[];
  selectedCandidateId: string | null;
  onSelect: (id: string) => void;
}

const SOURCE_ID = 'route-source';
const HIT_LAYER_ID = 'route-layer-hit';
const LINE_LAYER_ID = 'route-layer-color';

function validRoute(route: [number, number][]): [number, number][] {
  return route.filter(point => Number.isFinite(point[0]) && Number.isFinite(point[1]));
}

function colorForToxicity(value: number, min: number, max: number): string {
  if (max <= min) return '#2DD4BF';
  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
  if (ratio < 0.33) return '#34D399';
  if (ratio < 0.66) return '#FBBF24';
  return '#F87171';
}

export function RouteLayer({ map, candidates, selectedCandidateId, onSelect }: RouteLayerProps) {
  const clickHandlerRef = useRef<((event: any) => void) | null>(null);

  useEffect(() => {
    if (!map.isStyleLoaded()) return;

    if (!map.getSource(SOURCE_ID)) {
      map.addSource(SOURCE_ID, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    }
    if (!map.getLayer(HIT_LAYER_ID)) {
      map.addLayer({
        id: HIT_LAYER_ID,
        type: 'line',
        source: SOURCE_ID,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': 'transparent', 'line-width': 20 },
      });
    }
    if (!map.getLayer(LINE_LAYER_ID)) {
      map.addLayer({
        id: LINE_LAYER_ID,
        type: 'line',
        source: SOURCE_ID,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        // Color comes from each feature's actual per-edge toxicity value.
        paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'width'], 'line-opacity': ['get', 'opacity'] },
      });
    }

    const toxicityValues = candidates.flatMap(candidate => {
      const points = validRoute(candidate.route);
      return candidate.edge_toxicities.length === points.length - 1
        ? candidate.edge_toxicities.filter(Number.isFinite)
        : [];
    });
    const minToxicity = toxicityValues.length ? Math.min(...toxicityValues) : 0;
    const maxToxicity = toxicityValues.length ? Math.max(...toxicityValues) : 0;
    const features: GeoJSON.Feature<GeoJSON.LineString, Record<string, unknown>>[] = [];

    candidates.forEach(candidate => {
      const points = routeToGeoJSON(validRoute(candidate.route));
      if (points.length < 2) return;
      const selected = candidate.id === selectedCandidateId;
      const recommended = candidate.recommended;
      const width = selected ? 6 : recommended ? 6 : 3;
      const opacity = selected ? 1 : recommended ? 1.0 : 0.55;
      const edgeValues = candidate.edge_toxicities;
      const hasValidEdges = edgeValues.length === points.length - 1 && edgeValues.every(Number.isFinite);

      if (hasValidEdges) {
        for (let index = 0; index < points.length - 1; index += 1) {
          const toxicity = edgeValues[index];
          let lineCoords: [number, number][];
          
          if (candidate.edge_geometries && candidate.edge_geometries[index]) {
            lineCoords = routeToGeoJSON(candidate.edge_geometries[index] as [number, number][]);
          } else {
            lineCoords = [points[index], points[index + 1]];
          }

          features.push({
            type: 'Feature',
            properties: { id: candidate.id, toxicity, color: colorForToxicity(toxicity, minToxicity, maxToxicity), width, opacity },
            geometry: { type: 'LineString', coordinates: lineCoords },
          });
        }
      } else {
        // Contract-invalid/missing toxicity is rendered safely, without inventing a value.
        // We also extract full path geometry if we can instead of just node points.
        let fullLineCoords = points;
        if (candidate.edge_geometries && candidate.edge_geometries.length > 0) {
          fullLineCoords = routeToGeoJSON(candidate.edge_geometries.flat() as [number, number][]);
        }
        features.push({
          type: 'Feature',
          properties: { id: candidate.id, color: recommended ? '#2DD4BF' : '#718096', width, opacity },
          geometry: { type: 'LineString', coordinates: fullLineCoords },
        });
      }
    });

    features.sort((left, right) => Number(left.properties.id === selectedCandidateId) - Number(right.properties.id === selectedCandidateId));
    (map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features });

    if (clickHandlerRef.current) map.off('click', HIT_LAYER_ID, clickHandlerRef.current);
    const handleClick = (event: any) => {
      const id = event.features?.[0]?.properties?.id;
      if (typeof id === 'string') onSelect(id);
    };
    clickHandlerRef.current = handleClick;
    map.on('click', HIT_LAYER_ID, handleClick);

    const pointer = () => { map.getCanvas().style.cursor = 'pointer'; };
    const resetPointer = () => { map.getCanvas().style.cursor = ''; };
    map.on('mouseenter', HIT_LAYER_ID, pointer);
    map.on('mouseleave', HIT_LAYER_ID, resetPointer);
    return () => {
      map.off('click', HIT_LAYER_ID, handleClick);
      map.off('mouseenter', HIT_LAYER_ID, pointer);
      map.off('mouseleave', HIT_LAYER_ID, resetPointer);
    };
  }, [map, candidates, selectedCandidateId, onSelect]);

  return null;
}
