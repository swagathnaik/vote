import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import { ELECTION_ABI, ELECTION_STATES } from '../config';
import ElectionCard from '../components/ElectionCard';

export default function AdminDashboard() {
  const { account, factoryContract, signer } = useWeb3();
  const [elections, setElections] = useState([]);
  const [electionName, setElectionName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Management state for selected election
  const [selectedElection, setSelectedElection] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);
  const [candidateName, setCandidateName] = useState('');
  const [voterAddress, setVoterAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [electionDetail, setElectionDetail] = useState(null);
  const [candidates, setCandidates] = useState([]);

  const fetchElections = useCallback(async () => {
    if (!factoryContract || !account) return;
    setIsLoading(true);
    try {
      const infos = await factoryContract.getElectionInfos();
      const adminElections = infos
        .filter((info) => info.admin.toLowerCase() === account.toLowerCase())
        .map((info) => ({
          address: info.electionAddress,
          name: info.name,
          admin: info.admin.toLowerCase(),
        }));

      // Fetch state for each election
      const enriched = await Promise.all(
        adminElections.map(async (e) => {
          const contract = new ethers.Contract(e.address, ELECTION_ABI, signer);
          const state = await contract.state();
          return { ...e, state: Number(state) };
        })
      );

      setElections(enriched);
    } catch (err) {
      setMessage({ type: 'error', text: err.reason || err.message });
    } finally {
      setIsLoading(false);
    }
  }, [factoryContract, account, signer]);

  useEffect(() => {
    fetchElections();
  }, [fetchElections]);

  const createElection = async (e) => {
    e.preventDefault();
    if (!electionName.trim() || !factoryContract) return;
    setIsCreating(true);
    setMessage(null);
    try {
      const tx = await factoryContract.createElection(electionName.trim());
      await tx.wait();
      setElectionName('');
      setMessage({ type: 'success', text: `Election "${electionName.trim()}" created successfully!` });
      await fetchElections();
    } catch (err) {
      setMessage({ type: 'error', text: err.reason || err.message });
    } finally {
      setIsCreating(false);
    }
  };

  // Load selected election details
  const selectElection = useCallback(
    async (address) => {
      if (!signer) return;
      const contract = new ethers.Contract(address, ELECTION_ABI, signer);
      setSelectedContract(contract);
      setSelectedElection(address);

      const [name, state, candidateList, voterCount] = await Promise.all([
        contract.electionName(),
        contract.state(),
        contract.getCandidates(),
        contract.getRegisteredVoterCount(),
      ]);

      setElectionDetail({
        name,
        state: Number(state),
        stateName: ELECTION_STATES[Number(state)],
        voterCount: Number(voterCount),
      });

      setCandidates(
        candidateList.map((c) => ({
          id: Number(c.id),
          name: c.name,
          voteCount: Number(c.voteCount),
        }))
      );
    },
    [signer]
  );

  const refreshSelected = async () => {
    if (selectedElection) await selectElection(selectedElection);
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!candidateName.trim() || !selectedContract) return;
    setIsProcessing(true);
    setMessage(null);
    try {
      const tx = await selectedContract.addCandidate(candidateName.trim());
      await tx.wait();
      setCandidateName('');
      setMessage({ type: 'success', text: `Candidate "${candidateName.trim()}" added!` });
      await refreshSelected();
    } catch (err) {
      setMessage({ type: 'error', text: err.reason || err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRegisterVoter = async (e) => {
    e.preventDefault();
    if (!voterAddress.trim() || !selectedContract) return;
    setIsProcessing(true);
    setMessage(null);
    try {
      const tx = await selectedContract.registerVoter(voterAddress.trim());
      await tx.wait();
      setVoterAddress('');
      setMessage({ type: 'success', text: `Voter registered!` });
      await refreshSelected();
    } catch (err) {
      setMessage({ type: 'error', text: err.reason || err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartElection = async () => {
    if (!selectedContract) return;
    setIsProcessing(true);
    setMessage(null);
    try {
      const tx = await selectedContract.startElection();
      await tx.wait();
      setMessage({ type: 'success', text: 'Election started! Voters can now cast votes.' });
      await refreshSelected();
      await fetchElections();
    } catch (err) {
      setMessage({ type: 'error', text: err.reason || err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEndElection = async () => {
    if (!selectedContract) return;
    setIsProcessing(true);
    setMessage(null);
    try {
      const tx = await selectedContract.endElection();
      await tx.wait();
      setMessage({ type: 'success', text: 'Election ended! Final results are now available.' });
      await refreshSelected();
      await fetchElections();
    } catch (err) {
      setMessage({ type: 'error', text: err.reason || err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!account) {
    return (
      <div className="container">
        <h1 className="page-title">Admin Dashboard</h1>
        <div className="alert alert-info">Please connect your wallet to access the admin dashboard.</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Admin Dashboard</h1>

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {/* Create Election */}
      <div className="card mb-3">
        <h2 style={styles.sectionTitle}>Create New Election</h2>
        <form onSubmit={createElection} style={styles.form}>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Election name (e.g., Student Council 2024)"
              value={electionName}
              onChange={(e) => setElectionName(e.target.value)}
            />
            <button className="btn-success" type="submit" disabled={isCreating || !electionName.trim()}>
              {isCreating ? 'Creating...' : 'Create Election'}
            </button>
          </div>
        </form>
      </div>

      {/* Elections List */}
      <h2 style={styles.sectionTitle}>Your Elections</h2>
      {isLoading ? (
        <div className="loading">Loading elections...</div>
      ) : elections.length === 0 ? (
        <div className="text-muted text-center" style={{ padding: '40px' }}>
          No elections created yet. Create your first election above.
        </div>
      ) : (
        <div className="grid grid-2 mb-3">
          {elections.map((el) => (
            <div
              key={el.address}
              onClick={() => selectElection(el.address)}
              style={{
                ...styles.selectableCard,
                ...(selectedElection === el.address ? styles.selectedCard : {}),
              }}
            >
              <ElectionCard election={el} />
            </div>
          ))}
        </div>
      )}

      {/* Manage Selected Election */}
      {selectedElection && electionDetail && (
        <div className="card mt-3">
          <div style={styles.managementHeader}>
            <h2 style={styles.sectionTitle}>Manage: {electionDetail.name}</h2>
            <span className={`badge badge-${electionDetail.stateName.toLowerCase()}`}>
              {electionDetail.stateName}
            </span>
          </div>

          <div style={styles.stats}>
            <div style={styles.stat}>
              <span style={styles.statValue}>{candidates.length}</span>
              <span style={styles.statLabel}>Candidates</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statValue}>{electionDetail.voterCount}</span>
              <span style={styles.statLabel}>Registered Voters</span>
            </div>
          </div>

          {/* Only show management forms when in Created state */}
          {electionDetail.state === 0 && (
            <>
              {/* Add Candidate */}
              <div style={styles.managementSection}>
                <h3 style={styles.smallTitle}>Add Candidate</h3>
                <form onSubmit={handleAddCandidate} style={styles.formRow}>
                  <input
                    type="text"
                    placeholder="Candidate name"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                  />
                  <button className="btn-primary" type="submit" disabled={isProcessing || !candidateName.trim()}>
                    Add
                  </button>
                </form>
              </div>

              {/* Register Voter */}
              <div style={styles.managementSection}>
                <h3 style={styles.smallTitle}>Register Voter</h3>
                <form onSubmit={handleRegisterVoter} style={styles.formRow}>
                  <input
                    type="text"
                    placeholder="Voter wallet address (0x...)"
                    value={voterAddress}
                    onChange={(e) => setVoterAddress(e.target.value)}
                  />
                  <button className="btn-primary" type="submit" disabled={isProcessing || !voterAddress.trim()}>
                    Register
                  </button>
                </form>
              </div>

              {/* Start Election */}
              <div style={styles.managementSection}>
                <button
                  className="btn-success"
                  onClick={handleStartElection}
                  disabled={isProcessing || candidates.length === 0 || electionDetail.voterCount === 0}
                  style={{ width: '100%' }}
                >
                  {isProcessing ? 'Processing...' : 'Start Election'}
                </button>
                {(candidates.length === 0 || electionDetail.voterCount === 0) && (
                  <p style={styles.hint}>
                    Need at least 1 candidate and 1 registered voter to start.
                  </p>
                )}
              </div>
            </>
          )}

          {/* End Election */}
          {electionDetail.state === 1 && (
            <div style={styles.managementSection}>
              <button
                className="btn-danger"
                onClick={handleEndElection}
                disabled={isProcessing}
                style={{ width: '100%' }}
              >
                {isProcessing ? 'Processing...' : 'End Election'}
              </button>
            </div>
          )}

          {/* Candidates List */}
          {candidates.length > 0 && (
            <div style={styles.managementSection}>
              <h3 style={styles.smallTitle}>Candidates</h3>
              {candidates.map((c) => (
                <div key={c.id} style={styles.candidateRow}>
                  <span style={styles.candidateId}>#{c.id}</span>
                  <span style={styles.candidateNameText}>{c.name}</span>
                  <span style={styles.candidateVotes}>{c.voteCount} votes</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '16px',
  },
  form: {
    marginTop: '8px',
  },
  formRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  selectableCard: {
    cursor: 'pointer',
    borderRadius: '12px',
    transition: 'all 0.2s',
  },
  selectedCard: {
    outline: '2px solid #6c5ce7',
    borderRadius: '12px',
  },
  managementHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  stats: {
    display: 'flex',
    gap: '24px',
    marginBottom: '24px',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    background: '#16213e',
    padding: '12px 20px',
    borderRadius: '8px',
  },
  statValue: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#00cec9',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: '#8892b0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  managementSection: {
    marginBottom: '20px',
    paddingTop: '16px',
    borderTop: '1px solid #2d2d44',
  },
  smallTitle: {
    fontSize: '0.95rem',
    fontWeight: 600,
    color: '#e0e0e0',
    marginBottom: '10px',
  },
  hint: {
    fontSize: '0.8rem',
    color: '#8892b0',
    marginTop: '8px',
  },
  candidateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px',
    background: '#16213e',
    borderRadius: '8px',
    marginBottom: '6px',
  },
  candidateId: {
    color: '#6c5ce7',
    fontWeight: 700,
    fontSize: '0.85rem',
  },
  candidateNameText: {
    flex: 1,
    color: '#fff',
    fontWeight: 500,
  },
  candidateVotes: {
    color: '#8892b0',
    fontSize: '0.85rem',
    fontFamily: 'monospace',
  },
};
