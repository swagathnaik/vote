import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useElection } from '../hooks/useElection';
import { useWeb3 } from '../context/Web3Context';
import CandidateCard from '../components/CandidateCard';
import ResultChart from '../components/ResultChart';

export default function ElectionPage() {
  const { address } = useParams();
  const { account } = useWeb3();
  const { electionData, candidates, isLoading, error, castVote, refresh } = useElection(address);
  const [isVoting, setIsVoting] = useState(false);
  const [message, setMessage] = useState(null);

  const handleVote = async (candidateId) => {
    setIsVoting(true);
    setMessage(null);
    try {
      await castVote(candidateId);
      setMessage({ type: 'success', text: 'Your vote has been cast successfully and recorded on the blockchain!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.reason || err.message });
    } finally {
      setIsVoting(false);
    }
  };

  if (!account) {
    return (
      <div className="container">
        <div className="alert alert-info">Please connect your wallet to view this election.</div>
      </div>
    );
  }

  if (isLoading) {
    return <div className="container loading">Loading election data...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!electionData) return null;

  const canVote = electionData.state === 1 && electionData.isRegistered && !electionData.hasVoted;

  return (
    <div className="container">
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '8px' }}>
            {electionData.name}
          </h1>
          <span className={`badge badge-${electionData.stateName.toLowerCase()}`}>
            {electionData.stateName}
          </span>
        </div>
        <Link to={`/results/${address}`}>
          <button className="btn-secondary">View Results</button>
        </Link>
      </div>

      {/* Info bar */}
      <div style={styles.infoBar}>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Admin</span>
          <span style={styles.infoValue}>
            {electionData.admin.slice(0, 6)}...{electionData.admin.slice(-4)}
            {electionData.isAdmin && <span style={styles.youBadge}>You</span>}
          </span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Total Votes</span>
          <span style={styles.infoValue}>{electionData.totalVotes}</span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Registered Voters</span>
          <span style={styles.infoValue}>{electionData.voterCount}</span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Your Status</span>
          <span style={styles.infoValue}>
            {!electionData.isRegistered
              ? 'Not registered'
              : electionData.hasVoted
              ? 'Voted'
              : 'Registered'}
          </span>
        </div>
      </div>

      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {/* Voter status messages */}
      {electionData.state === 1 && !electionData.isRegistered && (
        <div className="alert alert-info">
          You are not registered to vote in this election.
        </div>
      )}

      {electionData.state === 0 && (
        <div className="alert alert-info">
          This election has not started yet. Waiting for admin to begin voting.
        </div>
      )}

      {/* Candidates */}
      <h2 style={styles.sectionTitle}>Candidates</h2>
      {candidates.length === 0 ? (
        <div className="text-muted text-center" style={{ padding: '40px' }}>
          No candidates added yet.
        </div>
      ) : (
        <div className="grid grid-3">
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              onVote={handleVote}
              canVote={canVote}
              hasVoted={electionData.hasVoted}
              isVoting={isVoting}
            />
          ))}
        </div>
      )}

      {/* Results preview */}
      {electionData.state === 2 && candidates.length > 0 && (
        <div className="card mt-3">
          <h2 style={styles.sectionTitle}>Final Results</h2>
          <ResultChart candidates={candidates} totalVotes={electionData.totalVotes} />
        </div>
      )}
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
  },
  infoBar: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
    marginBottom: '24px',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    background: '#1a1a2e',
    border: '1px solid #2d2d44',
    borderRadius: '10px',
    padding: '12px 18px',
    flex: '1 1 150px',
  },
  infoLabel: {
    fontSize: '0.75rem',
    color: '#8892b0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px',
  },
  infoValue: {
    fontSize: '0.95rem',
    color: '#fff',
    fontWeight: 600,
    fontFamily: 'monospace',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  youBadge: {
    background: 'rgba(108, 92, 231, 0.2)',
    color: '#6c5ce7',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 700,
  },
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '16px',
  },
};
