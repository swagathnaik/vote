import { useWeb3 } from '../context/Web3Context';

export default function ConnectWallet() {
  const { account, isConnecting, isCorrectNetwork, connectWallet, switchNetwork, disconnectWallet } = useWeb3();

  if (!account) {
    return (
      <button
        className="btn-primary"
        onClick={connectWallet}
        disabled={isConnecting}
        style={styles.btn}
      >
        {isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </button>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <button className="btn-danger" onClick={switchNetwork} style={styles.btn}>
        Switch to Hardhat
      </button>
    );
  }

  return (
    <div style={styles.connected}>
      <span style={styles.dot} />
      <span style={styles.address}>
        {account.slice(0, 6)}...{account.slice(-4)}
      </span>
      <button className="btn-secondary" onClick={disconnectWallet} style={styles.disconnectBtn}>
        Disconnect
      </button>
    </div>
  );
}

const styles = {
  btn: {
    fontSize: '0.85rem',
    padding: '8px 16px',
  },
  connected: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#16213e',
    padding: '6px 12px',
    borderRadius: '10px',
    border: '1px solid #2d2d44',
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#00b894',
  },
  address: {
    fontSize: '0.85rem',
    color: '#e0e0e0',
    fontFamily: 'monospace',
  },
  disconnectBtn: {
    fontSize: '0.75rem',
    padding: '4px 10px',
  },
};
