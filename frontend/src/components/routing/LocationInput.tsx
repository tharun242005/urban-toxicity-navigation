import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, LocateFixed } from 'lucide-react';
import { searchLocation, GeocodeResult } from '../../api/geocoder';
import { useGeolocation } from '../../hooks/useGeolocation';

interface LocationInputProps {
  label: string;
  value: { display_name: string; lat: number; lon: number } | null;
  onChange: (value: { display_name: string; lat: number; lon: number } | null) => void;
  placeholder?: string;
}

export function LocationInput({ label, value, onChange, placeholder = 'Search location...' }: LocationInputProps) {
  const [query, setQuery] = useState(value?.display_name || '');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  
  const { getCurrentLocation, loading: geoLoading } = useGeolocation();

  useEffect(() => {
    if (value) {
      setQuery(value.display_name);
    } else {
      setQuery('');
    }
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    
    if (val.length < 3) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setShowDropdown(true);
    setIsSearching(true);
    
    timeoutRef.current = window.setTimeout(async () => {
      const res = await searchLocation(val);
      setResults(res);
      setIsSearching(false);
    }, 500); // 500ms debounce
  };

  const handleSelect = (result: GeocodeResult) => {
    setQuery(result.display_name);
    setShowDropdown(false);
    onChange(result);
  };

  const handleUseCurrentLocation = async () => {
    try {
      setShowDropdown(false);
      setQuery('Detecting location...');
      const [lat, lon] = await getCurrentLocation();
      onChange({ display_name: 'Current Location', lat, lon });
    } catch (err) {
      setQuery('');
    }
  };

  const handleClear = () => {
    setQuery('');
    onChange(null);
    setResults([]);
    setShowDropdown(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      <label className="uppercase-label" style={{ display: 'block', marginBottom: 'var(--sp-2)' }}>{label}</label>
      <div style={{ 
        position: 'relative', 
        display: 'flex', 
        alignItems: 'center',
        background: 'var(--ink)',
        border: '1px solid var(--border-default)'
      }}>
        <div style={{ padding: '0 var(--sp-3)', color: 'var(--text-muted)' }}>
          <Search size={16} />
        </div>
        <input 
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => { if (query.length >= 3) setShowDropdown(true); }}
          placeholder={placeholder}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            padding: 'var(--sp-3) 0',
            outline: 'none',
            fontSize: 'var(--text-sm)'
          }}
        />
        {query && (
          <button onClick={handleClear} style={{ padding: '0 var(--sp-3)', color: 'var(--text-muted)' }}>
            <X size={16} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0,
          background: 'var(--surface-deep)', border: '1px solid var(--border-default)',
          borderTop: 'none', zIndex: 10, maxHeight: 250, overflowY: 'auto'
        }}>
          <button
            onClick={handleUseCurrentLocation}
            disabled={geoLoading}
            style={{
              width: '100%', padding: 'var(--sp-3)', display: 'flex', alignItems: 'center', gap: 'var(--sp-3)',
              background: 'transparent', color: 'var(--route-safe)', textAlign: 'left',
              borderBottom: '1px solid var(--border-subtle)', cursor: geoLoading ? 'wait' : 'pointer'
            }}
          >
            <LocateFixed size={16} />
            <span style={{ fontSize: 'var(--text-sm)' }}>
              {geoLoading ? 'Detecting...' : 'Use current location'}
            </span>
          </button>

          {isSearching ? (
            <div style={{ padding: 'var(--sp-3)', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Searching...</div>
          ) : results.length === 0 && query.length >= 3 ? (
            <div style={{ padding: 'var(--sp-3)', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No results found in Bengaluru.</div>
          ) : (
            results.map((r, i) => (
              <button
                key={i}
                onClick={() => handleSelect(r)}
                style={{
                  width: '100%', padding: 'var(--sp-3)', display: 'flex', alignItems: 'center', gap: 'var(--sp-3)',
                  background: 'transparent', color: 'var(--text-primary)', textAlign: 'left',
                  borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer'
                }}
              >
                <MapPin size={16} color="var(--text-muted)" />
                <span style={{ fontSize: 'var(--text-sm)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {r.display_name}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
