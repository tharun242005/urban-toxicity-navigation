import { useState } from 'react';
import { RouteResponse } from '../../api/client';
import { RouteMetrics } from './RouteMetrics';
import { RouteCandidateCard } from './RouteCandidateCard';
import { ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';

interface RouteResultPanelProps {
  response: RouteResponse;
  selectedCandidateId: string | null;
  onCandidateSelect: (id: string) => void;
}

export function RouteResultPanel({ response, selectedCandidateId, onCandidateSelect }: RouteResultPanelProps) {
  const [expanded, setExpanded] = useState(false);
  
  const selectedCandidate = response.candidates.find(c => c.id === selectedCandidateId) || response.candidates[0];
  if (!selectedCandidate) return null;

  return (
    <div style={{
      background: 'var(--surface-overlay)',
      border: '1px solid var(--border-default)',
      backdropFilter: 'blur(20px)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Primary Instrument */}
      <div style={{ padding: 'var(--sp-6)', borderBottom: expanded ? '1px solid var(--border-subtle)' : 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)' }}>
            <span className="uppercase-label" style={{ color: selectedCandidate.recommended ? 'var(--route-safe)' : 'var(--text-primary)' }}>
              {selectedCandidate.recommended ? 'Recommended Route' : `Alternative Route (Rank ${selectedCandidate.preference_rank})`}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', color: 'var(--text-muted)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>
            <ShieldCheck size={14} color="var(--atmo-cyan)" />
            {response.stake_hash.substring(0, 8)}
          </div>
        </div>

        <RouteMetrics 
          distance_m={selectedCandidate.distance_m}
          travel_time_s={selectedCandidate.travel_time_s}
          mean_concentration_ug_m3={selectedCandidate.mean_concentration_ug_m3}
          dose_ug={selectedCandidate.dose_ug}
        />
      </div>

      {/* Expand Toggle */}
      <button 
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%', padding: 'var(--sp-2)', background: 'var(--surface-deep)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'var(--sp-2)',
          color: 'var(--text-muted)', fontSize: 'var(--text-xs)', textTransform: 'uppercase',
          letterSpacing: '0.05em', borderTop: '1px solid var(--border-subtle)', borderBottom: expanded ? '1px solid var(--border-subtle)' : 'none'
        }}
      >
        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        {expanded ? 'Hide Alternatives' : `${response.candidates.length - 1} Alternatives`}
      </button>

      {/* Alternatives List */}
      {expanded && (
        <div style={{ padding: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)', maxHeight: '400px', overflowY: 'auto' }}>
          {response.candidates.map(candidate => (
            <RouteCandidateCard 
              key={candidate.id}
              candidate={candidate}
              isSelected={candidate.id === selectedCandidateId}
              onSelect={() => onCandidateSelect(candidate.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
