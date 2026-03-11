import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useElection } from '../hooks/useElection';
import { useWeb3 } from '../context/Web3Context';
import ResultChart from '../components/ResultChart';

export default function ResultsPage() {
  const { address } = useParams();
  const { account } = useWeb3();
  const { electionData, candidates, isLoading, error, getWinner, refresh } = useElection(address);
  const [winner, setWinner] = useState(null);

  // Auto-refresh results every 10 seconds during active voting
  useEffect(() => {
    if (!electionData || electionData.state !== 1) return;
    const interval = setInterval(refresh, 10000);
    return () => clearInterval(interval);
  }, [electionData, refresh]);

  // Get winner when election ends
  useEffect(() => {
    if (electionData && electionData.state === 2 && candidates.length > 0) {
      getWinner().then(setWinner).catch(() => {});
    }
  }, [electionData, candidates, getWinner]);

  if (!account) {
    return (
      <div className="container">
        <div className="alert alert-info">Please connect your wallet to view results.</div>
      </div>
    );
  }

  if (isLoading) {
    return <div className="container loading">Loading results...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!electionData) return null;

  return (
    <div className="container">
      <div style={styles.header}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '8px' }}>
            {electionData.name} — Results
          </h1>
          <span className={`badge badge-${electionData.stateName.toLowerCase()}`}>
            {electionData.stateName}
          </span>
          {electionData.state === 1 && (
            <span style={styles.liveIndicator}>LIVE</span>
          )}
        </div>
        <div style={styles.headerActions}>
          <button className="btn-secondary" onClick={refresh}>
            Refresh
          </button>
          <Link to={`/election/${address}`}>
            <button className="btn-primary">Go to Election</button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.stats}>
        <div style={styles.statCard}>
          <span style={styles.statValue}>{electionData.totalVotes}</span>
          <span style={styles.statLabel}>Total Votes Cast</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statValue}>{electionData.voterCount}</span>
          <span style={styles.statLabel}>Registered Voters</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statValue}>
            {electionData.voterCount > 0
              ? ((electionData.totalVotes / electionData.voterCount) * 100).toFixed(1)
              : 0}
            %
          </span>
          <span style={styles.statLabel}>Turnout</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statValue}>{candidates.length}</span>
          <span style={styles.statLabel}>Candidates</span>
        </div>
      </div>

      {/* Winner Banner */}
      {winner && electionData.state === 2 && (
        <div style={styles.winnerBanner}>
          <span style={styles.winnerLabel}>Winner</span>
          <span style={styles.winnerName}>{winner.name}</span>
          <span style={styles.winnerVotes}>{winner.voteCount} votes</span>
        </div>
      )}

      {/* Chart */}
      {candidates.length > 0 ? (
        <div className="card">
          <h2 style={styles.sectionTitle}>Vote Distribution</h2>
          <ResultChart candidates={candidates} totalVotes={electionData.totalVotes} />
        </div>
      ) : (
        <div className="text-muted text-center" style={{ padding: '40px' }}>
          No candidates in this election.
        </div>
      )}

      {/* Candidate Table */}
      {candidates.length > 0 && (
        <div className="card mt-3">
          <h2 style={styles.sectionTitle}>Detailed Results</h2>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Rank</th>
                <th style={styles.th}>Candidate</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Votes</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {[...candidates]
                .sort((a, b) => b.voteCount - a.voteCount)
                .map((c, i) => (
                  <tr key={c.id}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={styles.td}>
                      {c.name}
                      {winner && c.id === winner.id && electionData.state === 2 && (
                        <span style={styles.winnerTag}>WINNER</span>
                      )}
                    </td>
                    <td style={{ ...styles.td, textAlign: 'right', fontFamily: 'monospace' }}>
                      {c.voteCount}
                    </td>
                    <td style={{ ...styles.td, textAlign: 'right', fontFamily: 'monospace' }}>
                      {electionData.totalVotes > 0
                        ? ((c.voteCount / electionData.totalVotes) * 100).toFixed(1)
                        : 0}
                      %
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Blockchain info */}
      <div className="card mt-3">
        <h2 style={styles.sectionTitle}>Blockchain Verification</h2>
        <p style={styles.blockchainInfo}>
          All votes are recorded on the blockchain and can be independently verified.
        </p>
        <div style={styles.contractInfo}>
          <span style={styles.contractLabel}>Contract Address:</span>
          <code style={styles.contractValue}>{address}</code>
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  headerActions: {
    display: 'flex',
    gap: '8px',
  },
  liveIndicator: {
    display: 'inline-block',
    marginLeft: '10px',
    background: '#e17055',
    color: '#fff',
    padding: '2px 10px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '1px',
    animation: 'pulse 2s infinite',
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '12px',
    marginBottom: '24px',
  },
  statCard: {
    background: '#1a1a2e',
    border: '1px solid #2d2d44',
    borderRadius: '10px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '1.8rem',
    fontWeight: 700,
    color: '#00cec9',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: '#8892b0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginTop: '4px',
  },
  winnerBanner: {
    background: 'linear-gradient(135deg, rgba(108, 92, 231, 0.2), rgba(0, 206, 201, 0.2))',
    border: '1px solid rgba(108, 92, 231, 0.3)',
    borderRadius: '12px',
    padding: '24px',
    textAlign: 'center',
    marginBottom: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  winnerLabel: {
    fontSize: '0.85rem',
    color: '#8892b0',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  winnerName: {
    fontSize: '1.8rem',
    fontWeight: 700,
    color: '#fff',
  },
  winnerVotes: {
    fontSize: '1rem',
    color: '#00cec9',
    fontWeight: 600,
  },
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '10px 12px',
    color: '#8892b0',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #2d2d44',
  },
  td: {
    padding: '12px',
    color: '#e0e0e0',
    borderBottom: '1px solid #2d2d44',
  },
  winnerTag: {
    background: 'rgba(0, 184, 148, 0.2)',
    color: '#00b894',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 700,
    marginLeft: '8px',
  },
  blockchainInfo: {
    color: '#8892b0',
    fontSize: '0.9rem',
    marginBottom: '12px',
  },
  contractInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },
  contractLabel: {
    color: '#8892b0',
    fontSize: '0.85rem',
  },
  contractValue: {
    color: '#00cec9',
    fontSize: '0.85rem',
    fontFamily: 'monospace',
    background: '#16213e',
    padding: '4px 10px',
    borderRadius: '6px',
    wordBreak: 'break-all',
  },
};
