// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Election
 * @notice A single election contract with candidate management, voter registration,
 *         vote casting, and result tallying. Enforces one-vote-per-address.
 */
contract Election {
    // ─── State ──────────────────────────────────────────────────────────
    address public admin;
    string public electionName;

    enum ElectionState { Created, Voting, Ended }
    ElectionState public state;

    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    struct Voter {
        bool isRegistered;
        bool hasVoted;
        uint256 votedCandidateId;
    }

    Candidate[] public candidates;
    mapping(address => Voter) public voters;
    address[] public registeredVoterList;
    uint256 public totalVotes;

    // ─── Events ─────────────────────────────────────────────────────────
    event CandidateAdded(uint256 indexed candidateId, string name);
    event VoterRegistered(address indexed voter);
    event VoteCast(address indexed voter, uint256 indexed candidateId);
    event ElectionStarted();
    event ElectionEnded();

    // ─── Modifiers ──────────────────────────────────────────────────────
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier inState(ElectionState _state) {
        require(state == _state, "Invalid election state for this action");
        _;
    }

    // ─── Constructor ────────────────────────────────────────────────────
    constructor(string memory _name, address _admin) {
        electionName = _name;
        admin = _admin;
        state = ElectionState.Created;
    }

    // ─── Admin Functions ────────────────────────────────────────────────

    /**
     * @notice Add a candidate to the election. Only callable before voting starts.
     */
    function addCandidate(string memory _name) external onlyAdmin inState(ElectionState.Created) {
        uint256 candidateId = candidates.length;
        candidates.push(Candidate(candidateId, _name, 0));
        emit CandidateAdded(candidateId, _name);
    }

    /**
     * @notice Register a voter address. Only callable before voting starts.
     */
    function registerVoter(address _voter) external onlyAdmin inState(ElectionState.Created) {
        require(!voters[_voter].isRegistered, "Voter already registered");
        voters[_voter].isRegistered = true;
        registeredVoterList.push(_voter);
        emit VoterRegistered(_voter);
    }

    /**
     * @notice Start the voting period. Requires at least one candidate.
     */
    function startElection() external onlyAdmin inState(ElectionState.Created) {
        require(candidates.length > 0, "Must have at least one candidate");
        require(registeredVoterList.length > 0, "Must have at least one registered voter");
        state = ElectionState.Voting;
        emit ElectionStarted();
    }

    /**
     * @notice End the voting period.
     */
    function endElection() external onlyAdmin inState(ElectionState.Voting) {
        state = ElectionState.Ended;
        emit ElectionEnded();
    }

    // ─── Voter Functions ────────────────────────────────────────────────

    /**
     * @notice Cast a vote for a candidate. One vote per registered voter.
     */
    function vote(uint256 _candidateId) external inState(ElectionState.Voting) {
        Voter storage sender = voters[msg.sender];
        require(sender.isRegistered, "You are not a registered voter");
        require(!sender.hasVoted, "You have already voted");
        require(_candidateId < candidates.length, "Invalid candidate ID");

        sender.hasVoted = true;
        sender.votedCandidateId = _candidateId;
        candidates[_candidateId].voteCount += 1;
        totalVotes += 1;

        emit VoteCast(msg.sender, _candidateId);
    }

    // ─── View Functions ─────────────────────────────────────────────────

    /**
     * @notice Get the total number of candidates.
     */
    function getCandidateCount() external view returns (uint256) {
        return candidates.length;
    }

    /**
     * @notice Get all candidates with their vote counts.
     */
    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }

    /**
     * @notice Get a single candidate by ID.
     */
    function getCandidate(uint256 _candidateId) external view returns (Candidate memory) {
        require(_candidateId < candidates.length, "Invalid candidate ID");
        return candidates[_candidateId];
    }

    /**
     * @notice Check if an address has voted.
     */
    function hasVoterVoted(address _voter) external view returns (bool) {
        return voters[_voter].hasVoted;
    }

    /**
     * @notice Check if an address is registered.
     */
    function isVoterRegistered(address _voter) external view returns (bool) {
        return voters[_voter].isRegistered;
    }

    /**
     * @notice Get the number of registered voters.
     */
    function getRegisteredVoterCount() external view returns (uint256) {
        return registeredVoterList.length;
    }

    /**
     * @notice Get the winning candidate (only after election ends).
     */
    function getWinner() external view inState(ElectionState.Ended) returns (Candidate memory winner) {
        require(candidates.length > 0, "No candidates");
        winner = candidates[0];
        for (uint256 i = 1; i < candidates.length; i++) {
            if (candidates[i].voteCount > winner.voteCount) {
                winner = candidates[i];
            }
        }
    }
}
