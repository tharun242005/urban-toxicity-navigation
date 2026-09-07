import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AuditPanel } from '../components/audit/AuditPanel';
import { AuditVerification } from '../components/audit/AuditVerification';
import { getAudit, AuditResponse } from '../api/client';
import { useJourneyContext } from '../context/JourneyContext';
export function AuditPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialHash = searchParams.get('hash') || '';
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditResponse | null>(null);
  const [currentHash, setCurrentHash] = useState<string>('');
  
  const [sessionHash, setSessionHash] = useState<string | null>(null);

  const { routing, equilibrium } = useJourneyContext();
  const currentData = equilibrium.result || routing.data;

  useEffect(() => {
    if (currentData && currentData.stake_hash) {
      setSessionHash(currentData.stake_hash);
    } else {
      setSessionHash(null);
    }

    // Auto-verify if hash in URL
    if (initialHash) {
      handleVerify(initialHash);
    }
  }, []);

  const handleVerify = async (hash: string) => {
    setLoading(true);
    setError(null);
    setAudit(null);
    setCurrentHash(hash);
    setSearchParams({ hash });

    try {
      const resp = await getAudit(hash);
      setAudit(resp);
    } catch (err: any) {
      if (err.status === 404) {
        setError('Audit record not found');
      } else {
        setError('Audit service unavailable');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--sp-12) 0', background: 'var(--ink)' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--sp-8)', padding: '0 var(--sp-6)' }}>
        
        <header>
          <h1 style={{ fontSize: 'var(--text-3xl)', letterSpacing: '0.02em', marginBottom: 'var(--sp-2)' }}>System Audit</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Cryptographic verification of routing decisions against environmental state.</p>
        </header>

        {sessionHash && !initialHash && !audit && (
          <div style={{ padding: 'var(--sp-4)', background: 'var(--surface-overlay)', border: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Route verified by audit trail</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', marginTop: 'var(--sp-1)' }}>{sessionHash}</div>
            </div>
            <button 
              onClick={() => handleVerify(sessionHash)}
              style={{ background: 'var(--text-primary)', color: 'var(--ink)', padding: 'var(--sp-2) var(--sp-4)', border: 'none', fontWeight: 600, fontSize: 'var(--text-xs)', textTransform: 'uppercase', cursor: 'pointer' }}
            >
              Verify Latest Route
            </button>
          </div>
        )}

        <AuditPanel initialHash={initialHash} onVerify={handleVerify} loading={loading} />

        {error && (
          <div style={{ padding: 'var(--sp-6)', background: 'rgba(255, 123, 115, 0.1)', border: '1px solid var(--high-risk)', color: 'var(--high-risk)', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {audit && (
          <AuditVerification audit={audit} hash={currentHash} />
        )}
      </div>
    </div>
  );
}
