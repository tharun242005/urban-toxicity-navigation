import { PlumeResponse } from '../../api/client';
import { AlertTriangle } from 'lucide-react';

interface WakeAlertProps {
  plume: PlumeResponse | null;
}

export function WakeAlert({ plume }: WakeAlertProps) {
  if (!plume || !plume.wake) return null;

  return (
    <div style={{
      background: 'var(--high-risk-dim)', border: '1px solid var(--high-risk)',
      padding: 'var(--sp-4)', backdropFilter: 'blur(20px)', width: 300,
      display: 'flex', alignItems: 'flex-start', gap: 'var(--sp-3)'
    }}>
      <AlertTriangle color="var(--high-risk)" size={20} style={{ flexShrink: 0 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-1)' }}>
        <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--high-risk)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Predicted Pollution Wake
        </div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', lineHeight: 1.4 }}>
          A modeled exposure zone is currently present.
        </div>
      </div>
    </div>
  );
}
