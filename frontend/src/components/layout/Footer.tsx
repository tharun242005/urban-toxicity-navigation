export function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-default)',
        padding: 'var(--sp-4) var(--sp-6)',
        background: 'var(--surface-deep)',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-xs)',
      }}
    >
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--sp-2)' }}>
        <div>
          <span style={{ color: 'var(--text-secondary)' }}>URBAN TOXICITY NAVIGATION</span>
          <span style={{ margin: '0 var(--sp-2)' }}>·</span>
          <span>Research prototype v1.0</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span>Bengaluru 12.97°N 77.59°E</span>
        </div>
      </div>
    </footer>
  );
}
