import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import { ELECTION_ABI, ELECTION_STATES } from '../config';
import ElectionCard from '../components/ElectionCard';

export default function VoterDashboard() {
  const { account, factoryContract, signer } = useWeb3();
  const [allElections, setAllElections] = useState([]);
  const [registeredElections, setRegisteredElections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchElections = useCallback(async () => {
    if (!factoryContract || !account || !signer) return;
    setIsLoading(true);
    try {
      const infos = await factoryContract.getElectionInfos();

      const enriched = await Promise.all(
        infos.map(async (info) => {
          const contract = new ethers.Contract(info.electionAddress, ELECTION_ABI, signer);
          const [state, isRegistered, hasVoted] = await Promise.all([
            contract.state(),
            contract.isVoterRegistered(account),
            contract.hasVoterVoted(account),
          ]);
          return {
            address: info.electionAddress,
            name: info.name,
            admin: info.admin.toLowerCase(),
            state: Number(state),
            isRegistered,
            hasVoted,
          };
        })
      );

      setAllElections(enriched);
      setRegisteredElections(enriched.filter((e) => e.isRegistered));
    } catch (err) {
      console.error('Failed to fetch elections:', err);
    } finally {
      setIsLoading(false);
    }
  }, [factoryContract, account, signer]);

  useEffect(() => {
    fetchElections();
  }, [fetchElections]);

  if (!account) {
    return (
      <div className="container">
        <h1 className="page-title">Voter Dashboard</h1>
        <div className="alert alert-info">Please connect your wallet to view your elections.</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Voter Dashboard</h1>

      <div style={styles.walletInfo}>
        <span style={styles.label}>Your Wallet:</span>
        <span style={styles.address}>{account}</span>
      </div>

      {/* Elections voter is registered for */}
      <h2 style={styles.sectionTitle}>Your Elections</h2>
      {isLoading ? (
        <div className="loading">Loading elections...</div>
      ) : registeredElections.length === 0 ? (
        <div className="alert alert-info">
          You are not registered for any elections yet. Ask an election admin to register your wallet address.
        </div>
      ) : (
        <div className="grid grid-2 mb-3">
          {registeredElections.map((el) => (
            <div key={el.address}>
              <ElectionCard election={el} />
              <div style={styles.statusRow}>
                {el.hasVoted ? (
                  <span style={styles.votedStatus}>You have voted</span>
                ) : el.state === 1 ? (
                  <span style={styles.pendingStatus}>Vote pending</span>
                ) : el.state === 0 ? (
                  <span style={styles.waitingStatus}>Waiting to start</span>
                ) : (
                  <span style={styles.endedStatus}>Election ended</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All active elections */}
      <h2 style={styles.sectionTitle}>All Elections</h2>
      {!isLoading && allElections.length === 0 ? (
        <div className="text-muted text-center" style={{ padding: '40px' }}>
          No elections available.
        </div>
      ) : (
        <div className="grid grid-2">
          {allElections.map((el) => (
            <ElectionCard key={el.address} election={el} />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  walletInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#1a1a2e',
    border: '1px solid #2d2d44',
    borderRadius: '10px',
    padding: '12px 16px',
    marginBottom: '24px',
  },
  label: {
    fontSize: '0.85rem',
    color: '#8892b0',
  },
  address: {
    fontSize: '0.85rem',
    color: '#e0e0e0',
    fontFamily: 'monospace',
    wordBreak: 'break-all',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '16px',
  },
  statusRow: {
    marginTop: '8px',
    padding: '8px 16px',
    borderRadius: '8px',
    textAlign: 'center',
    fontSize: '0.85rem',
    fontWeight: 600,
  },
  votedStatus: {
    color: '#00b894',
  },
  pendingStatus: {
    color: '#fdcb6e',
  },
  waitingStatus: {
    color: '#8892b0',
  },
  endedStatus: {
    color: '#e17055',
  },
};
