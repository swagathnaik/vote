// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./Election.sol";

/**
 * @title VotingFactory
 * @notice Factory contract that deploys Election instances and tracks them.
 */
contract VotingFactory {
    // ─── State ──────────────────────────────────────────────────────────
    address[] public elections;

    struct ElectionInfo {
        address electionAddress;
        string name;
        address admin;
    }

    ElectionInfo[] public electionInfos;

    // ─── Events ─────────────────────────────────────────────────────────
    event ElectionCreated(address indexed electionAddress, string name, address indexed admin);

    // ─── Functions ──────────────────────────────────────────────────────

    /**
     * @notice Create a new election. The caller becomes the admin.
     */
    function createElection(string memory _name) external returns (address) {
        Election newElection = new Election(_name, msg.sender);
        address electionAddr = address(newElection);

        elections.push(electionAddr);
        electionInfos.push(ElectionInfo(electionAddr, _name, msg.sender));

        emit ElectionCreated(electionAddr, _name, msg.sender);
        return electionAddr;
    }

    /**
     * @notice Get all deployed election addresses.
     */
    function getElections() external view returns (address[] memory) {
        return elections;
    }

    /**
     * @notice Get the total number of deployed elections.
     */
    function getElectionCount() external view returns (uint256) {
        return elections.length;
    }

    /**
     * @notice Get info for all elections.
     */
    function getElectionInfos() external view returns (ElectionInfo[] memory) {
        return electionInfos;
    }
}
