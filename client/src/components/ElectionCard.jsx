import { Link } from 'react-router-dom';

const STATE_BADGES = {
  0: { label: 'Created', className: 'badge-created' },
  1: { label: 'Voting', className: 'badge-voting' },
  2: { label: 'Ended', className: 'badge-ended' },
};

export default function ElectionCard({ election }) {
  const badge = STATE_BADGES[election.state] || STATE_BADGES[0];

  return (
    <div className="card" style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.name}>{election.name}</h3>
        <span className={`badge ${badge.className}`}>{badge.label}</span>
      </div>

      <div style={styles.info}>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Admin</span>
          <span style={styles.infoValue}>
            {election.admin.slice(0, 6)}...{election.admin.slice(-4)}
          </span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Address</span>
          <span style={styles.infoValue}>
            {election.address.slice(0, 6)}...{election.address.slice(-4)}
          </span>
        </div>
      </div>

      <div style={styles.actions}>
        <Link to={`/election/${election.address}`}>
          <button className="btn-primary" style={styles.btn}>
            {election.state === 2 ? 'View Results' : 'Open Election'}
          </button>
        </Link>
        {election.state !== 2 && (
          <Link to={`/results/${election.address}`}>
            <button className="btn-secondary" style={styles.btn}>
              Live Results
            </button>
          </Link>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: '1.15rem',
    fontWeight: 600,
    color: '#fff',
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: '0.8rem',
    color: '#8892b0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  infoValue: {
    fontSize: '0.85rem',
    color: '#e0e0e0',
    fontFamily: 'monospace',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    marginTop: '4px',
  },
  btn: {
    fontSize: '0.85rem',
    padding: '8px 16px',
  },
};
