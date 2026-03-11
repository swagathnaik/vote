export default function CandidateCard({ candidate, onVote, canVote, hasVoted, isVoting }) {
  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.id}>#{candidate.id}</div>
        <h3 style={styles.name}>{candidate.name}</h3>
      </div>
      <div style={styles.votes}>
        <span style={styles.voteCount}>{candidate.voteCount}</span>
        <span style={styles.voteLabel}>votes</span>
      </div>
      {canVote && !hasVoted && (
        <button
          className="btn-primary"
          onClick={() => onVote(candidate.id)}
          disabled={isVoting}
          style={styles.voteBtn}
        >
          {isVoting ? 'Casting Vote...' : 'Vote'}
        </button>
      )}
      {hasVoted && (
        <div style={styles.votedBadge}>Vote Cast</div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: '#1a1a2e',
    border: '1px solid #2d2d44',
    borderRadius: '12px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    transition: 'border-color 0.2s',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  id: {
    background: 'rgba(108, 92, 231, 0.2)',
    color: '#6c5ce7',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
  },
  name: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#fff',
  },
  votes: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '6px',
  },
  voteCount: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#00cec9',
  },
  voteLabel: {
    fontSize: '0.85rem',
    color: '#8892b0',
  },
  voteBtn: {
    width: '100%',
  },
  votedBadge: {
    textAlign: 'center',
    padding: '10px',
    background: 'rgba(0, 184, 148, 0.15)',
    color: '#00b894',
    borderRadius: '8px',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
};
