import { TransportMode } from '../../api/client';
import { Footprints, Bike, Car } from 'lucide-react';

interface ModeSelectorProps {
  value: TransportMode;
  onChange: (mode: TransportMode) => void;
}

const MODES: { id: TransportMode; label: string; icon: React.ReactNode }[] = [
  { id: 'jogger', label: 'Walk / Jog', icon: <Footprints size={16} /> },
  { id: 'cyclist', label: 'Bicycle', icon: <Bike size={16} /> },
  { id: 'two_wheeler', label: 'Two-wheeler', icon: <Car size={16} /> }, // Using Car icon for 2W for now or custom svg
  { id: 'car', label: 'Car', icon: <Car size={16} /> }
];

export function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div>
      <label className="uppercase-label" style={{ display: 'block', marginBottom: 'var(--sp-2)' }}>Mode</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: 'var(--border-default)', border: '1px solid var(--border-default)' }}>
        {MODES.map((mode) => {
          const isSelected = value === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => onChange(mode.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--sp-2)',
                background: isSelected ? 'var(--route-safe-dim)' : 'var(--ink)',
                color: isSelected ? 'var(--route-safe)' : 'var(--text-muted)',
                gap: 'var(--sp-1)',
                transition: 'all 0.2s'
              }}
            >
              {mode.icon}
              <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{mode.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
