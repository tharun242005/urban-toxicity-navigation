import { useMemo, useEffect, useState } from 'react';
import { PlumeResponse } from '../../api/client';

interface AirPulseProps {
  plume: PlumeResponse | null;
  lastUpdated: number | null;
}

export function AirPulse({ plume, lastUpdated }: AirPulseProps) {
  const [secondsAgo, setSecondsAgo] = useState(0);

  useEffect(() => {
    if (!lastUpdated) return;
    const interval = setInterval(() => {
      setSecondsAgo(Math.floor((Date.now() - lastUpdated) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [lastUpdated]);

  const stats = useMemo(() => {
    if (!plume || !plume.edges || plume.edges.length === 0) return null;
    
    let sum = 0;
    let max = -Infinity;
    let validCount = 0;

    for (const edge of plume.edges) {
      if (typeof edge.toxicity === 'number' && isFinite(edge.toxicity)) {
        sum += edge.toxicity;
        if (edge.toxicity > max) max = edge.toxicity;
        validCount++;
      }
    }

    if (validCount === 0) return null;

    return {
      count: validCount,
      mean: sum / validCount,
      max: max
    };
  }, [plume]);

  if (!stats) {
    return (
      <div style={{
        background: 'var(--surface-overlay)', border: '1px solid var(--border-default)',
        padding: 'var(--sp-4)', backdropFilter: 'blur(20px)', width: 300
      }}>
        <div style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Live City Pulse</div>
        <div style={{ marginTop: 'var(--sp-2)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          No toxicity observations available
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: 'var(--surface-overlay)', border: '1px solid var(--border-default)',
      padding: 'var(--sp-4)', backdropFilter: 'blur(20px)', width: 300,
      display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>
          Live City Pulse
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--text-xs)', color: 'var(--route-safe)' }}>
          <div style={{ width: 6, height: 6, background: 'var(--route-safe)', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
          LIVE
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--sp-2)' }}>
        <span style={{ fontSize: 'var(--text-4xl)', fontWeight: 300, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
          {stats.mean.toFixed(1)}
        </span>
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>mean toxicity</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Observed edges</span>
          <span style={{ color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{stats.count.toLocaleString()}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Max toxicity</span>
          <span style={{ color: 'var(--high-risk)', fontVariantNumeric: 'tabular-nums' }}>{stats.max.toFixed(1)}</span>
        </div>
      </div>

      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--sp-3)', marginTop: 'var(--sp-2)' }}>
        Updated {secondsAgo === 0 ? 'just now' : `${secondsAgo}s ago`}
      </div>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
