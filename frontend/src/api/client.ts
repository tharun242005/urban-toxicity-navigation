/* ============================================================
   API CLIENT — Typed interface to FastAPI backend
   Matches: shared/schemas.py exactly
   ============================================================ */

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '');

/* ── Request types ── */

export type TransportMode = 'jogger' | 'cyclist' | 'two_wheeler' | 'car';
export type RouteModel = 'stpignn' | 'persistence' | 'stream';

export interface RouteRequest {
  origin: [number, number];        // [lat, lon]
  destination: [number, number];   // [lat, lon]
  mode: TransportMode;
  departure_time?: string | null;  // ISO datetime
  route_model?: RouteModel | null;
  commuter_counts?: Record<TransportMode, number> | null;
}

/* ── Response types ── */

export interface RouteScoreExplanation {
  base_score: number;
  dose_contribution: number;
  distance_contribution: number;
  final_score: number;
}

export interface NeuralModelExplanation {
  available: boolean;
  method: string;
  target: string;
  feature_attributions: Record<string, number>;
  reason: string | null;
}

export interface RouteExplanation {
  route_score: RouteScoreExplanation;
  neural_model: NeuralModelExplanation | null;
}

export interface RouteCandidate {
  id: string;
  route: [number, number][];       // [lat, lon][]
  edge_toxicities: number[];
  edge_geometries?: [number, number][][];
  node_ids: number[];
  distance_m: number;
  travel_time_s: number;
  mean_concentration_ug_m3: number;
  dose_ug: number;
  preference_rank: number;
  recommended: boolean;
  explanation: RouteExplanation;
}

export interface RouteResponse {
  route: [number, number][];       // [lat, lon][]
  total_cost_w: number;
  stake_hash: string;
  stable_corridor_id: string;
  matching_applied: boolean;
  simulated_commuter_counts: Record<string, number>;
  route_capacities: Record<string, number>;
  candidates: RouteCandidate[];
}

/* ── Plume types ── */

export interface PlumeEdge {
  u: number;
  v: number;
  k: number;
  lat: number;
  lon: number;
  toxicity: number;
}

export interface WakePolygonGeometry {
  type: 'Polygon';
  coordinates: number[][][]; // GeoJSON [longitude, latitude] rings
}

export interface WakeFeature {
  type: 'Feature';
  geometry: WakePolygonGeometry | null;
  properties?: Record<string, unknown>;
}

/** The API now returns GeoJSON; the array form is accepted for legacy snapshots. */
export type WakePayload = WakeFeature | WakePolygonGeometry | number[][] | null;

export interface PlumeResponse {
  edges: PlumeEdge[];
  timestamp: string;
  wake: WakePayload;
}

/* ── Audit types ── */

export interface AuditResponse {
  valid: boolean;
  route?: [number, number][];
  env_seed?: string;
  timestamp?: string;
  meta?: Record<string, unknown>;
}

/* ── Health ── */

export interface HealthResponse {
  status: string;
}

/* ── Error wrapper ── */

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/* ── Fetch helper ── */

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE}${path}`;
  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
  } catch (err) {
    throw new ApiError(
      `Network error: cannot reach backend at ${API_BASE}. Is FastAPI running on port 8000?`,
      0
    );
  }

  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = await response.text().catch(() => null);
    }
    throw new ApiError(
      `API error ${response.status}: ${response.statusText}`,
      response.status,
      body
    );
  }

  return response.json() as Promise<T>;
}

/* ── API functions ── */

export function getHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>('/health');
}

export function getPlume(): Promise<PlumeResponse> {
  return apiFetch<PlumeResponse>('/plume');
}

export function postRoute(request: RouteRequest): Promise<RouteResponse> {
  return apiFetch<RouteResponse>('/route', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function getAudit(stakeHash: string): Promise<AuditResponse> {
  return apiFetch<AuditResponse>(`/audit/${encodeURIComponent(stakeHash)}`);
}
