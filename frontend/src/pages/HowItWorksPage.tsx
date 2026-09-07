import { ArrowDown } from 'lucide-react';

export function HowItWorksPage() {
  const flow = [
    { title: 'DATA', desc: 'Raw environmental readings, meteorological vectors, and traffic topologies are collected from distributed sensors across Bengaluru.' },
    { title: 'INGESTION', desc: 'High-frequency telemetry is filtered, normalised, and aligned spatially before entering the pipeline.' },
    { title: 'REDIS STREAMS', desc: 'A real-time pub/sub architecture manages state and distributes computational load across worker nodes.' },
    { title: 'PHYSICS + ST-PIGNN', desc: 'Spatiotemporal Physics-Informed Graph Neural Networks estimate the continuous pollution field, incorporating fluid dynamics and street canyon effects.' },
    { title: 'TOXICITY-AWARE ROUTING', desc: 'A multi-objective pathfinding algorithm queries the generated toxicity surface to optimise for both minimal distance and minimal inhaled dose.' },
    { title: 'GALE-SHAPLEY', desc: 'When capacity constraints arise in clean corridors, agents are matched to routes using stable marriage mathematics to maintain system equilibrium.' },
    { title: 'FASTAPI', desc: 'The Python backend aggregates neural estimations and routing outputs, serving them securely via a high-performance REST interface.' },
    { title: 'MAP', desc: 'The React application renders the geospatial data dynamically via MapLibre, providing actionable environmental intelligence.' }
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--sp-12) 0', background: 'var(--ink)' }}>
      <div className="container" style={{ maxWidth: 600 }}>
        <h1 style={{ fontSize: 'var(--text-4xl)', textAlign: 'center', marginBottom: 'var(--sp-4)' }}>System Architecture</h1>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: 'var(--sp-16)', fontSize: 'var(--text-lg)' }}>
          The computational pipeline transforming raw environmental telemetry into actionable routing intelligence.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {flow.map((step, i) => (
            <div key={step.title} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{
                background: 'var(--surface-deep)',
                border: '1px solid var(--border-default)',
                padding: 'var(--sp-6)',
                width: '100%',
                textAlign: 'center',
                position: 'relative',
              }}>
                <h3 style={{ color: 'var(--atmo-cyan)', fontSize: 'var(--text-sm)', letterSpacing: '0.1em', fontFamily: 'var(--font-mono)', marginBottom: 'var(--sp-2)' }}>{step.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
              
              {i < flow.length - 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: 'var(--sp-4) 0' }}>
                  <div style={{ width: 1, height: 24, background: 'var(--border-subtle)' }} />
                  <ArrowDown size={16} color="var(--border-default)" style={{ margin: 'var(--sp-2) 0' }} />
                  <div style={{ width: 1, height: 24, background: 'var(--border-subtle)' }} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
