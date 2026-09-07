import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useBackendHealth } from '../../hooks/useBackendHealth';

export function TopNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const health = useBackendHealth();

  const navLinks = [
    { to: '/navigate', label: 'Navigate' },
    { to: '/environment', label: 'Live Air' },
    { to: '/insights', label: 'Insights' },
    { to: '/equilibrium', label: 'Equilibrium' },
    { to: '/audit', label: 'Audit' },
    { to: '/how-it-works', label: 'Methodology' },
  ];

  const healthColor = health.status === 'online' ? 'var(--route-safe)'
    : health.status === 'offline' ? 'var(--high-risk)'
    : 'var(--text-muted)';

  const healthLabel = health.status === 'online' ? 'Routing online'
    : health.status === 'offline' ? 'Routing offline'
    : 'Checking...';

  return (
    <>
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 'var(--z-nav)' as any,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--sp-4) var(--sp-6)',
          background: 'var(--surface-overlay)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-subtle)',
          height: 'var(--nav-height)',
        }}
      >
        <NavLink
          to="/"
          onClick={() => setMobileOpen(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--sp-2)',
            fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-display)',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          <div style={{ width: 6, height: 6, background: 'var(--route-safe)' }} />
          UTN Bengaluru
        </NavLink>

        {/* Desktop Links */}
        <div className="desktop-nav" style={{ display: 'flex', gap: 'var(--sp-6)', alignItems: 'center' }}>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                fontSize: 'var(--text-xs)',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: isActive ? 'var(--route-safe)' : 'var(--text-secondary)',
                borderBottom: isActive ? '1px solid var(--route-safe)' : '1px solid transparent',
                paddingBottom: '2px',
                transition: 'color 0.2s',
              })}
            >
              {link.label}
            </NavLink>
          ))}

          {/* Health indicator */}
          <div
            title={healthLabel}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--sp-1)',
              fontSize: 'var(--text-xs)',
              color: healthColor,
            }}
          >
            <div style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: healthColor,
              ...(health.status === 'online' ? { animation: 'pulse-dot 2s infinite' } : {}),
            }} />
          </div>

          <ThemeToggle />
        </div>

        {/* Mobile Toggle */}
        <div className="mobile-nav-controls" style={{ display: 'none', alignItems: 'center', gap: 'var(--sp-2)' }}>
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ color: 'var(--text-primary)', padding: 'var(--sp-1)' }}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            top: 'var(--nav-height)',
            left: 0,
            right: 0,
            bottom: 0,
            background: 'var(--ink)',
            zIndex: 499,
            display: 'flex',
            flexDirection: 'column',
            padding: 'var(--sp-6)',
            gap: 'var(--sp-6)',
            overflowY: 'auto',
          }}
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              style={({ isActive }) => ({
                fontSize: 'var(--text-lg)',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: isActive ? 'var(--route-safe)' : 'var(--text-primary)',
                borderLeft: isActive ? '3px solid var(--route-safe)' : '3px solid transparent',
                paddingLeft: 'var(--sp-4)',
                textDecoration: 'none',
              })}
            >
              {link.label}
            </NavLink>
          ))}

          {/* Health indicator in mobile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--text-sm)', color: healthColor, paddingLeft: 'var(--sp-4)' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: healthColor }} />
            {healthLabel}
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-controls { display: flex !important; }
        }
      `}</style>
    </>
  );
}
