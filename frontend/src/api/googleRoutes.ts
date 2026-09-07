import { TransportMode } from './client';

export type BaselineRoute = {
  provider: "google" | "conventional";
  label: string;
  route: [number, number][]; // [latitude, longitude]
  distance_m: number;
  travel_time_s: number;
  alternatives?: BaselineRoute[];
};

// Map backend mode to Google Routes API (REST v2) travelMode
const mapTravelMode = (mode: TransportMode): string => {
  switch (mode) {
    case 'jogger': return 'WALK';
    case 'cyclist': return 'BICYCLE';
    case 'two_wheeler': return 'TWO_WHEELER';
    case 'car': return 'DRIVE';
    default: return 'DRIVE';
  }
};

// Polyline Decoder (Google maps standard algorithm)
function decodePolyline(encoded: string): [number, number][] {
  const poly: [number, number][] = [];
  let index = 0, len = encoded.length;
  let lat = 0, lng = 0;

  while (index < len) {
    let b, shift = 0, result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lng += dlng;

    poly.push([lat / 1e5, lng / 1e5]);
  }
  return poly;
}

export async function computeGoogleRoute(
  origin: [number, number],
  destination: [number, number],
  mode: TransportMode
): Promise<BaselineRoute> {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new Error('Google Maps API Key is missing');
  }

  const url = `https://routes.googleapis.com/directions/v2:computeRoutes`;

  const payload = {
    origin: {
      location: {
        latLng: { latitude: origin[0], longitude: origin[1] }
      }
    },
    destination: {
      location: {
        latLng: { latitude: destination[0], longitude: destination[1] }
      }
    },
    travelMode: mapTravelMode(mode),
    routingPreference: 'TRAFFIC_AWARE',
    computeAlternativeRoutes: false,
    languageCode: 'en-US',
    units: 'METRIC'
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Google API returned ${response.status}`);
  }

  const data = await response.json();

  if (!data.routes || data.routes.length === 0) {
    throw new Error('No routes returned from Google');
  }

  const route = data.routes[0];
  
  // Parse duration (e.g., "1200s")
  const durationStr = route.duration || "0s";
  const travelTimeS = parseInt(durationStr.replace('s', ''), 10);

  return {
    provider: "google",
    label: "GOOGLE ROUTES",
    route: decodePolyline(route.polyline.encodedPolyline),
    distance_m: route.distanceMeters,
    travel_time_s: travelTimeS
  };
}
