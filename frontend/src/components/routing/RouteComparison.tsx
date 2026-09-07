import { RouteCandidate } from '../../api/client';
import { RouteScoreBreakdown } from '../insights/RouteScoreBreakdown';
import { NeuralExplanation } from '../insights/NeuralExplanation';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

import { Link } from 'react-router-dom';
import { formatDistance, formatDose, formatTime } from '../../lib/formatters';
import { BaselineRoute } from '../../api/googleRoutes';

interface Props {
  recommended: RouteCandidate;
  stakeHash?: string;
  baseline?: BaselineRoute | null;
  baselineLoading?: boolean;
  baselineError?: string | null;
}

export function RouteComparison({ recommended, stakeHash, baseline, baselineLoading, baselineError }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
      <button 
        onClick={() => setExpanded(!expanded)}
        style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: 'var(--sp-4)', background: 'var(--surface-deep)', border: '1px solid var(--border-subtle)',
          color: 'var(--text-primary)', cursor: 'pointer', fontSize: 'var(--text-sm)', textTransform: 'uppercase', letterSpacing: '0.05em'
        }}
      >
        <span>See route scoring details</span>
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {expanded && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-8)', padding: 'var(--sp-4) 0', borderTop: '1px solid var(--border-default)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <h4 style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>Score Breakdown</h4>
            <RouteScoreBreakdown score={recommended.explanation.route_score} />
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            <NeuralExplanation explanation={recommended.explanation.neural_model} />
            
            <div style={{ padding: 'var(--sp-4)' }}>
              <h4 style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', marginBottom: 'var(--sp-2)' }}>Baseline Comparison</h4>
              
              {baselineLoading && (
                <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', padding: 'var(--sp-2) 0' }}>
                  Comparing conventional routing...
                </div>
              )}
              
              {baselineError && (
                <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', padding: 'var(--sp-2) 0', fontStyle: 'italic' }}>
                  {baselineError}
                </div>
              )}

              {baseline && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--sp-2)', marginTop: 'var(--sp-4)', background: 'var(--surface-overlay)', border: '1px solid var(--border-default)', padding: 'var(--sp-3)' }}>
                  {/* Header */}
                  <div></div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Our Route</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{baseline.label}</div>
                  
                  {/* Distance */}
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Distance</div>
                  <div style={{ fontSize: 'var(--text-sm)' }}>{formatDistance(recommended.distance_m)}</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{formatDistance(baseline.distance_m)}</div>
                  
                  {/* Time */}
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Time</div>
                  <div style={{ fontSize: 'var(--text-sm)' }}>{formatTime(recommended.travel_time_s)}</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{formatTime(baseline.travel_time_s)}</div>
                  
                  {/* Exposure */}
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Exposure</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--route-safe)' }}>{formatDose(recommended.dose_ug)}</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>—</div>
                </div>
              )}
              
              {baseline && baseline.provider === 'google' && (
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--sp-2)', fontStyle: 'italic' }}>
                  Google Routes does not provide toxicity exposure.
                </div>
              )}
            </div>

            {stakeHash && (
              <div style={{ marginTop: 'auto', padding: 'var(--sp-4)', background: 'var(--surface-overlay)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 'var(--sp-2)' }}>Route Verified by Audit Trail</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-primary)', marginBottom: 'var(--sp-3)', wordBreak: 'break-all' }}>{stakeHash}</div>
                <Link to={`/audit?hash=${encodeURIComponent(stakeHash)}`} style={{ fontSize: 'var(--text-xs)', color: 'var(--route-safe)', textDecoration: 'none', textTransform: 'uppercase', fontWeight: 600, display: 'inline-block', border: '1px solid var(--route-safe)', padding: 'var(--sp-2) var(--sp-4)' }}>
                  View Audit
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
