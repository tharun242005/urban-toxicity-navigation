/* ============================================================
   ROUTE COMPARISON — Compare recommended vs baseline
   ============================================================ */

import type { RouteCandidate } from '../api/client';

export interface RouteComparisonResult {
  recommended: RouteCandidate;
  baseline: RouteCandidate;
  baselineLabel: string;
  distanceDiffM: number;
  timeDiffS: number;
  doseDiffUg: number;
  concentrationDiffUgM3: number;
  doseReductionRatio: number | null; // e.g., 0.25 means 25% lower dose
}

/**
 * Compare the recommended route against the worst-dose candidate (conventional baseline).
 * Returns null if fewer than 2 candidates.
 */
export function compareRoutes(
  candidates: RouteCandidate[],
  googleLabel?: string
): RouteComparisonResult | null {
  if (candidates.length < 2) return null;

  const recommended = candidates.find((c) => c.recommended);
  if (!recommended) return null;

  // Baseline = highest dose candidate (conventional shortest-distance-like)
  const nonRecommended = candidates.filter((c) => !c.recommended);
  if (nonRecommended.length === 0) return null;

  const baseline = nonRecommended.reduce((worst, c) =>
    c.dose_ug > worst.dose_ug ? c : worst
  );

  const doseReductionRatio =
    baseline.dose_ug > 0
      ? (baseline.dose_ug - recommended.dose_ug) / baseline.dose_ug
      : null;

  return {
    recommended,
    baseline,
    baselineLabel: googleLabel || 'Conventional baseline',
    distanceDiffM: recommended.distance_m - baseline.distance_m,
    timeDiffS: recommended.travel_time_s - baseline.travel_time_s,
    doseDiffUg: recommended.dose_ug - baseline.dose_ug,
    concentrationDiffUgM3:
      recommended.mean_concentration_ug_m3 -
      baseline.mean_concentration_ug_m3,
    doseReductionRatio,
  };
}
