export function PollutionLegend() {
  return (
    <div style={{
      background: 'var(--surface-overlay)', border: '1px solid var(--border-default)',
      padding: 'var(--sp-4)', backdropFilter: 'blur(20px)',
      display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)', width: 220
    }}>
      <div style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
        Toxicity Level
      </div>
      
      <div style={{ height: 6, width: '100%', background: 'linear-gradient(to right, #8DE7F2, #6EE7C8, #FFC46B, #FF7B73, #E95D65)', borderRadius: 3 }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
        <span>Lower</span>
        <span>Higher</span>
      </div>

      <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--sp-3)', marginTop: 'var(--sp-1)', display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
        <div style={{ width: 16, height: 16, background: 'rgba(255, 123, 115, 0.15)', border: '2px dashed #FF7B73' }} />
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Predicted wake</span>
      </div>
    </div>
  );
}
