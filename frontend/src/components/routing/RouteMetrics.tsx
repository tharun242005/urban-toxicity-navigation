import { formatDistance, formatTime, formatConcentration, formatDose } from '../../lib/formatters';

interface RouteMetricsProps {
  distance_m: number;
  travel_time_s: number;
  mean_concentration_ug_m3: number;
  dose_ug: number;
  layout?: 'row' | 'grid';
}

export function RouteMetrics({ distance_m, travel_time_s, mean_concentration_ug_m3, dose_ug, layout = 'row' }: RouteMetricsProps) {
  const MetricItem = ({ label, value, color = 'var(--text-primary)' }: { label: string, value: string, color?: string }) => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <span className="uppercase-label" style={{ fontSize: '0.65rem' }}>{label}</span>
      <span style={{ fontSize: 'var(--text-lg)', color, fontWeight: 500 }}>{value}</span>
    </div>
  );

  return (
    <div style={{ 
      display: layout === 'grid' ? 'grid' : 'flex',
      gridTemplateColumns: layout === 'grid' ? '1fr 1fr' : 'none',
      gap: 'var(--sp-4)',
      justifyContent: layout === 'row' ? 'space-between' : 'initial'
    }}>
      <MetricItem label="Distance" value={formatDistance(distance_m)} />
      <MetricItem label="Time" value={formatTime(travel_time_s)} />
      <MetricItem label="Mean Conc." value={formatConcentration(mean_concentration_ug_m3)} />
      <MetricItem label="Inhaled Dose" value={formatDose(dose_ug)} color="var(--route-safe)" />
    </div>
  );
}
