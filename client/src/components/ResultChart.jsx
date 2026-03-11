export default function ResultChart({ candidates, totalVotes }) {
  const maxVotes = Math.max(...candidates.map((c) => c.voteCount), 1);

  const colors = ['#6c5ce7', '#00cec9', '#e17055', '#fdcb6e', '#00b894', '#74b9ff', '#a29bfe', '#fab1a0'];

  return (
    <div style={styles.container}>
      {candidates.map((candidate, index) => {
        const percentage = totalVotes > 0 ? ((candidate.voteCount / totalVotes) * 100).toFixed(1) : 0;
        const barWidth = totalVotes > 0 ? (candidate.voteCount / maxVotes) * 100 : 0;
        const color = colors[index % colors.length];

        return (
          <div key={candidate.id} style={styles.row}>
            <div style={styles.label}>
              <span style={styles.candidateName}>{candidate.name}</span>
              <span style={styles.voteInfo}>
                {candidate.voteCount} votes ({percentage}%)
              </span>
            </div>
            <div style={styles.barContainer}>
              <div
                style={{
                  ...styles.bar,
                  width: `${barWidth}%`,
                  background: color,
                }}
              />
            </div>
          </div>
        );
      })}

      <div style={styles.total}>
        Total Votes: <strong>{totalVotes}</strong>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  row: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  candidateName: {
    fontSize: '0.95rem',
    fontWeight: 600,
    color: '#fff',
  },
  voteInfo: {
    fontSize: '0.85rem',
    color: '#8892b0',
    fontFamily: 'monospace',
  },
  barContainer: {
    background: '#16213e',
    borderRadius: '6px',
    height: '28px',
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: '6px',
    transition: 'width 0.5s ease',
    minWidth: '2px',
  },
  total: {
    textAlign: 'center',
    color: '#8892b0',
    fontSize: '0.9rem',
    paddingTop: '8px',
    borderTop: '1px solid #2d2d44',
  },
};
