export function MapLegend() {
  return (
    <div style={{
      position: 'absolute',
      right: 'var(--sp-6)',
      bottom: 'var(--sp-6)',
      background: 'var(--surface-overlay)',
      border: '1px solid var(--border-default)',
      padding: 'var(--sp-4)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--sp-2)',
      fontSize: 'var(--text-xs)',
      fontFamily: 'var(--font-mono)',
      color: 'var(--text-secondary)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
        <div style={{ width: 12, height: 12, background: 'var(--text-primary)', border: '2px solid var(--ink)', borderRadius: '50%' }} />
        Origin
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
        <div style={{ width: 12, height: 12, background: 'var(--text-primary)', border: '2px solid var(--route-safe)' }} />
        Destination
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
        <div style={{ width: 24, height: 4, background: 'var(--route-safe)' }} />
        Recommended Route
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
        <div style={{ width: 24, height: 2, background: 'var(--text-muted)' }} />
        Alternate Route
      </div>
    </div>
  );
}
