import { Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import ConnectWallet from './ConnectWallet';

export default function Navbar() {
  const { account } = useWeb3();
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/admin', label: 'Admin' },
    { path: '/voter', label: 'Voter' },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>&#9878;</span> BlockVote
        </Link>

        <div style={styles.links}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                ...styles.link,
                ...(location.pathname === link.path ? styles.activeLink : {}),
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <ConnectWallet />
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: '#1a1a2e',
    borderBottom: '1px solid #2d2d44',
    padding: '0 20px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px',
  },
  logo: {
    fontSize: '1.3rem',
    fontWeight: 700,
    color: '#fff',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    fontSize: '1.5rem',
    color: '#6c5ce7',
  },
  links: {
    display: 'flex',
    gap: '8px',
  },
  link: {
    padding: '8px 16px',
    borderRadius: '8px',
    color: '#8892b0',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: 500,
    transition: 'all 0.2s',
  },
  activeLink: {
    color: '#fff',
    background: 'rgba(108, 92, 231, 0.2)',
  },
};
