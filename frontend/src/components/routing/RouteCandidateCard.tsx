import { RouteCandidate } from '../../api/client';
import { RouteMetrics } from './RouteMetrics';

interface RouteCandidateCardProps {
  candidate: RouteCandidate;
  isSelected: boolean;
  onSelect: () => void;
}

export function RouteCandidateCard({ candidate, isSelected, onSelect }: RouteCandidateCardProps) {
  const isRecommended = candidate.recommended;
  
  return (
    <button
      onClick={onSelect}
      style={{
        width: '100%',
        textAlign: 'left',
        background: isSelected ? 'var(--surface-raised)' : 'transparent',
        border: `1px solid ${isSelected ? (isRecommended ? 'var(--route-safe)' : 'var(--text-primary)') : 'var(--border-default)'}`,
        padding: 'var(--sp-4)',
        cursor: 'pointer',
        transition: 'all 0.2s',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--sp-3)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 'var(--sp-2)', alignItems: 'center' }}>
          <span style={{ 
            display: 'inline-block', width: 20, height: 20, 
            background: isRecommended ? 'var(--route-safe)' : 'var(--surface-deep)',
            color: isRecommended ? 'var(--ink)' : 'var(--text-primary)',
            borderRadius: '50%', textAlign: 'center', lineHeight: '20px',
            fontSize: 'var(--text-xs)', fontWeight: 'bold'
          }}>
            {candidate.preference_rank}
          </span>
          <span style={{ fontSize: 'var(--text-sm)', color: isRecommended ? 'var(--route-safe)' : 'var(--text-primary)' }}>
            {isRecommended ? 'Recommended' : 'Alternative'}
          </span>
        </div>
      </div>
      
      <RouteMetrics 
        distance_m={candidate.distance_m}
        travel_time_s={candidate.travel_time_s}
        mean_concentration_ug_m3={candidate.mean_concentration_ug_m3}
        dose_ug={candidate.dose_ug}
        layout="grid"
      />
    </button>
  );
}
