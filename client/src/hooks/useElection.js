import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { ELECTION_ABI, ELECTION_STATES } from '../config';
import { useWeb3 } from '../context/Web3Context';

export function useElection(electionAddress) {
  const { signer, provider, account } = useWeb3();
  const [election, setElection] = useState(null);
  const [electionData, setElectionData] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize contract
  useEffect(() => {
    if (!electionAddress || !signer) return;
    const contract = new ethers.Contract(electionAddress, ELECTION_ABI, signer);
    setElection(contract);
  }, [electionAddress, signer]);

  // Fetch election data
  const fetchElectionData = useCallback(async () => {
    if (!election || !account) return;

    setIsLoading(true);
    setError(null);
    try {
      const [name, admin, state, totalVotes, candidateList, isRegistered, hasVoted, voterCount] =
        await Promise.all([
          election.electionName(),
          election.admin(),
          election.state(),
          election.totalVotes(),
          election.getCandidates(),
          election.isVoterRegistered(account),
          election.hasVoterVoted(account),
          election.getRegisteredVoterCount(),
        ]);

      const formattedCandidates = candidateList.map((c) => ({
        id: Number(c.id),
        name: c.name,
        voteCount: Number(c.voteCount),
      }));

      setElectionData({
        address: electionAddress,
        name,
        admin: admin.toLowerCase(),
        state: Number(state),
        stateName: ELECTION_STATES[Number(state)],
        totalVotes: Number(totalVotes),
        isRegistered,
        hasVoted,
        voterCount: Number(voterCount),
        isAdmin: admin.toLowerCase() === account.toLowerCase(),
      });

      setCandidates(formattedCandidates);
    } catch (err) {
      setError(err.reason || err.message);
    } finally {
      setIsLoading(false);
    }
  }, [election, account, electionAddress]);

  useEffect(() => {
    fetchElectionData();
  }, [fetchElectionData]);

  // Contract interaction functions
  const addCandidate = async (name) => {
    if (!election) throw new Error('Contract not initialized');
    const tx = await election.addCandidate(name);
    await tx.wait();
    await fetchElectionData();
  };

  const registerVoter = async (voterAddress) => {
    if (!election) throw new Error('Contract not initialized');
    const tx = await election.registerVoter(voterAddress);
    await tx.wait();
    await fetchElectionData();
  };

  const startElection = async () => {
    if (!election) throw new Error('Contract not initialized');
    const tx = await election.startElection();
    await tx.wait();
    await fetchElectionData();
  };

  const endElection = async () => {
    if (!election) throw new Error('Contract not initialized');
    const tx = await election.endElection();
    await tx.wait();
    await fetchElectionData();
  };

  const castVote = async (candidateId) => {
    if (!election) throw new Error('Contract not initialized');
    const tx = await election.vote(candidateId);
    await tx.wait();
    await fetchElectionData();
  };

  const getWinner = async () => {
    if (!election) throw new Error('Contract not initialized');
    const winner = await election.getWinner();
    return {
      id: Number(winner.id),
      name: winner.name,
      voteCount: Number(winner.voteCount),
    };
  };

  return {
    election,
    electionData,
    candidates,
    isLoading,
    error,
    addCandidate,
    registerVoter,
    startElection,
    endElection,
    castVote,
    getWinner,
    refresh: fetchElectionData,
  };
}
