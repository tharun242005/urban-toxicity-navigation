import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div style={{ width: '100%' }}>
      {/* 1. Hero: Full viewport, cinematic background */}
      <section
        style={{
          position: 'relative',
          width: '100%',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          backgroundImage: 'linear-gradient(to right, rgba(7, 17, 15, 0.9) 0%, rgba(7, 17, 15, 0.4) 50%, rgba(7, 17, 15, 0.1) 100%), url(/hero-bangalore.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Subtle route-line geometry */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: 0.15 }}>
          <path d="M0,800 C400,600 800,900 1440,300" fill="none" stroke="var(--route-safe)" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M0,900 C600,700 900,400 1440,200" fill="none" stroke="var(--atmo-cyan)" strokeWidth="0.5" />
        </svg>

        <div className="container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
          {/* Text Content */}
          <div style={{ maxWidth: 700 }}>
            <h1
              style={{
                fontSize: 'var(--text-6xl)',
                fontWeight: 600,
                color: '#ffffff',
                lineHeight: 1.05,
                marginBottom: 'var(--sp-6)',
                letterSpacing: '-0.03em',
              }}
            >
              Take the route your lungs would choose.
            </h1>
            <p
              style={{
                fontSize: 'var(--text-xl)',
                color: 'rgba(255, 255, 255, 0.7)',
                marginBottom: 'var(--sp-10)',
                fontWeight: 300,
                maxWidth: 500,
              }}
            >
              Toxicity-aware navigation for Bengaluru.
            </p>
            <div style={{ display: 'flex', gap: 'var(--sp-4)' }}>
              <Link
                to="/navigate"
                style={{
                  display: 'inline-block',
                  padding: 'var(--sp-4) var(--sp-8)',
                  background: 'var(--route-safe)',
                  color: 'var(--ink)',
                  fontSize: 'var(--text-sm)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontWeight: 600,
                }}
              >
                Plan a safer route
              </Link>
              <Link
                to="/environment"
                style={{
                  display: 'inline-block',
                  padding: 'var(--sp-4) var(--sp-8)',
                  background: 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  color: '#ffffff',
                  fontSize: 'var(--text-sm)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Explore live air
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Narrative statement */}
      <section style={{ padding: 'var(--sp-32) 0', background: 'var(--ink)' }}>
        <div className="container" style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'var(--text-4xl)', fontWeight: 300, color: 'var(--text-primary)', lineHeight: 1.2 }}>
            A shorter route through a congested corridor can expose you to <span style={{ color: 'var(--caution)' }}>3–6× more fine particulate matter</span> than a slightly longer path through cleaner streets.
          </h2>
        </div>
      </section>

      {/* 3. Large route comparison visual */}
      <section style={{ padding: 'var(--sp-24) 0', background: 'var(--surface-deep)' }}>
        <div className="container editorial-grid">
          <div style={{ gridColumn: '2 / 6', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="uppercase-label" style={{ marginBottom: 'var(--sp-4)', color: 'var(--atmo-cyan)' }}>Visual Analysis</div>
            <h3 style={{ fontSize: 'var(--text-3xl)', marginBottom: 'var(--sp-6)' }}>The illusion of distance.</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-lg)', lineHeight: 1.6 }}>
              Conventional routing algorithms optimise purely for time and distance. Our engine treats inhaled dose as the primary cost function, revealing alternate corridors that significantly reduce exposure.
            </p>
          </div>
          <div style={{ gridColumn: '7 / 12', position: 'relative', height: 500, border: '1px solid var(--border-default)', background: 'var(--ink)', overflow: 'hidden' }}>
            {/* Abstract map visual */}
            <svg width="100%" height="100%" style={{ opacity: 0.8 }}>
              <path d="M50,400 Q200,300 400,100" fill="none" stroke="var(--border-subtle)" strokeWidth="4" />
              <path d="M50,400 Q200,450 400,100" fill="none" stroke="var(--route-safe)" strokeWidth="4" />
              <circle cx="50" cy="400" r="6" fill="#fff" />
              <circle cx="400" cy="100" r="6" fill="#fff" />

              {/* Data overlays */}
              <g transform="translate(150, 150)">
                <rect width="180" height="80" fill="var(--surface-deep)" stroke="var(--border-default)" />
                <text x="15" y="30" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">CONVENTIONAL</text>
                <text x="15" y="55" fill="var(--high-risk)" fontSize="18" fontWeight="bold">28.4 µg</text>
                <text x="15" y="70" fill="var(--text-secondary)" fontSize="10">2.1km · 12min</text>
              </g>

              <g transform="translate(250, 350)">
                <rect width="180" height="80" fill="var(--route-safe-dim)" stroke="var(--route-safe)" />
                <text x="15" y="30" fill="var(--route-safe)" fontSize="10" fontFamily="var(--font-mono)">TOXICITY-AWARE</text>
                <text x="15" y="55" fill="#34dae3ff" fontSize="18" fontWeight="bold">9.2 µg</text>
                <text x="15" y="70" fill="var(--text-secondary)" fontSize="10">2.4km · 14min</text>
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* 4. Environmental city pulse */}
      <section style={{ padding: 'var(--sp-32) 0', background: 'var(--ink)' }}>
        <div className="container editorial-grid">
          <div style={{ gridColumn: '2 / 5' }}>
            <h3 style={{ fontSize: 'var(--text-4xl)', lineHeight: 1.1, marginBottom: 'var(--sp-6)' }}>Live City Pulse</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Real-time ingestion of meteorological data and ground sensors feeds the ST-PIGNN model, continually updating the toxicity surface of Bengaluru.
            </p>
          </div>
          <div style={{ gridColumn: '6 / 12', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-12)' }}>
            <div style={{ borderTop: '1px solid var(--border-default)', paddingTop: 'var(--sp-4)' }}>
              <div className="uppercase-label" style={{ marginBottom: 'var(--sp-2)' }}>Active Edges Monitored</div>
              <div style={{ fontSize: 'var(--text-5xl)', color: 'var(--route-safe)', fontFamily: 'var(--font-mono)' }}>142,805</div>
            </div>
            <div style={{ borderTop: '1px solid var(--border-default)', paddingTop: 'var(--sp-4)' }}>
              <div className="uppercase-label" style={{ marginBottom: 'var(--sp-2)' }}>System Status</div>
              <div style={{ fontSize: 'var(--text-5xl)', color: 'var(--atmo-cyan)', fontFamily: 'var(--font-mono)' }}>NOMINAL</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Research/technology story */}
      <section style={{ padding: 'var(--sp-24) 0', background: 'var(--surface-deep)', borderTop: '1px solid var(--border-default)', borderBottom: '1px solid var(--border-default)' }}>
        <div className="container editorial-grid">
          <div style={{ gridColumn: '2 / 8' }}>
            <div className="uppercase-label" style={{ marginBottom: 'var(--sp-6)', color: 'var(--caution)' }}>Methodology</div>
            <h3 style={{ fontSize: 'var(--text-3xl)', marginBottom: 'var(--sp-6)' }}>Physics-Informed Neural Networks</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-lg)', lineHeight: 1.6, marginBottom: 'var(--sp-8)' }}>
              Our architecture fuses traditional Gaussian plume dispersion models with advanced graph neural networks. By capturing urban canyon effects and dynamic wind vectors, we simulate the exact micro-environment you walk through.
            </p>
            <Link to="/how-it-works" style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--text-primary)', borderBottom: '1px solid var(--text-primary)', paddingBottom: '4px', textTransform: 'uppercase', fontSize: 'var(--text-xs)', letterSpacing: '0.1em' }}>
              Read the research formulation →
            </Link>
          </div>
        </div>
      </section>

      {/* 6. CTA */}
      <section style={{ padding: 'var(--sp-32) 0', background: 'var(--ink)', textAlign: 'center' }}>
        <h2 style={{ fontSize: 'var(--text-5xl)', marginBottom: 'var(--sp-10)' }}>Route for the air you breathe.</h2>
        <Link
          to="/navigate"
          style={{
            display: 'inline-block',
            padding: 'var(--sp-5) var(--sp-10)',
            background: 'var(--text-primary)',
            color: 'var(--ink)',
            fontSize: 'var(--text-sm)',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            fontWeight: 600,
          }}
        >
          Begin Navigation
        </Link>
      </section>
    </div>
  );
}
