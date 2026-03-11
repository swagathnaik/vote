import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';

export default function Home() {
  const { account, connectWallet, isConnecting } = useWeb3();

  return (
    <div className="container">
      {/* Hero Section */}
      <div style={styles.hero}>
        <h1 style={styles.title}>
          Secure Decentralized
          <br />
          <span style={styles.highlight}>Voting System</span>
        </h1>
        <p style={styles.subtitle}>
          A transparent, tamper-proof voting platform powered by blockchain.
          Every vote is recorded immutably. No central authority. No fraud.
        </p>

        {!account ? (
          <button
            className="btn-primary"
            onClick={connectWallet}
            disabled={isConnecting}
            style={styles.ctaBtn}
          >
            {isConnecting ? 'Connecting...' : 'Connect MetaMask to Start'}
          </button>
        ) : (
          <div style={styles.ctaLinks}>
            <Link to="/admin">
              <button className="btn-primary" style={styles.ctaBtn}>
                Admin Dashboard
              </button>
            </Link>
            <Link to="/voter">
              <button className="btn-secondary" style={styles.ctaBtn}>
                Voter Dashboard
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* Features */}
      <div style={styles.features}>
        {features.map((feature, i) => (
          <div key={i} className="card" style={styles.featureCard}>
            <div style={styles.featureIcon}>{feature.icon}</div>
            <h3 style={styles.featureTitle}>{feature.title}</h3>
            <p style={styles.featureDesc}>{feature.desc}</p>
          </div>
        ))}
      </div>

      {/* How it Works */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>How It Works</h2>
        <div style={styles.steps}>
          {steps.map((step, i) => (
            <div key={i} style={styles.step}>
              <div style={styles.stepNumber}>{i + 1}</div>
              <div>
                <h4 style={styles.stepTitle}>{step.title}</h4>
                <p style={styles.stepDesc}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: '\u{1F512}',
    title: 'Tamper-Proof',
    desc: 'Votes are stored on the blockchain and cannot be altered, deleted, or duplicated.',
  },
  {
    icon: '\u{1F50D}',
    title: 'Transparent',
    desc: 'Anyone can verify election results. All transactions are publicly auditable.',
  },
  {
    icon: '\u{1F464}',
    title: 'One Person, One Vote',
    desc: 'Smart contracts enforce single vote per registered address. No duplicates possible.',
  },
  {
    icon: '\u{1F310}',
    title: 'Decentralized',
    desc: 'No central server controls the election. Distributed across the blockchain network.',
  },
  {
    icon: '\u{26A1}',
    title: 'Instant Results',
    desc: 'Vote counting is automatic via smart contracts. Results available in real-time.',
  },
  {
    icon: '\u{1F6E1}',
    title: 'Secure Auth',
    desc: 'Wallet-based authentication using ECDSA digital signatures via MetaMask.',
  },
];

const steps = [
  { title: 'Connect Wallet', desc: 'Authenticate using your MetaMask wallet. No passwords needed.' },
  { title: 'Admin Creates Election', desc: 'Admin deploys a new election, adds candidates, registers voters.' },
  { title: 'Voters Cast Votes', desc: 'Registered voters select a candidate. Vote is sent as a blockchain transaction.' },
  { title: 'Results Tallied', desc: 'Smart contract auto-counts votes. Results are verifiable by anyone.' },
];

const styles = {
  hero: {
    textAlign: 'center',
    padding: '60px 0 40px',
  },
  title: {
    fontSize: '2.8rem',
    fontWeight: 800,
    color: '#fff',
    lineHeight: 1.2,
  },
  highlight: {
    color: '#6c5ce7',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#8892b0',
    maxWidth: '600px',
    margin: '20px auto 32px',
    lineHeight: 1.7,
  },
  ctaBtn: {
    fontSize: '1rem',
    padding: '14px 32px',
  },
  ctaLinks: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
    marginBottom: '48px',
  },
  featureCard: {
    textAlign: 'center',
  },
  featureIcon: {
    fontSize: '2rem',
    marginBottom: '12px',
  },
  featureTitle: {
    fontSize: '1.05rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '8px',
  },
  featureDesc: {
    fontSize: '0.9rem',
    color: '#8892b0',
    lineHeight: 1.6,
  },
  section: {
    marginBottom: '48px',
  },
  sectionTitle: {
    fontSize: '1.6rem',
    fontWeight: 700,
    color: '#fff',
    textAlign: 'center',
    marginBottom: '32px',
  },
  steps: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  step: {
    display: 'flex',
    gap: '16px',
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: '#6c5ce7',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.9rem',
    flexShrink: 0,
  },
  stepTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '4px',
  },
  stepDesc: {
    fontSize: '0.9rem',
    color: '#8892b0',
  },
};
