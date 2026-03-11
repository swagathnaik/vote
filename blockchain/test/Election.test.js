const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingFactory", function () {
  let factory;
  let owner, voter1, voter2, voter3;

  beforeEach(async function () {
    [owner, voter1, voter2, voter3] = await ethers.getSigners();
    const VotingFactory = await ethers.getContractFactory("VotingFactory");
    factory = await VotingFactory.deploy();
    await factory.waitForDeployment();
  });

  it("should start with zero elections", async function () {
    expect(await factory.getElectionCount()).to.equal(0);
  });

  it("should create a new election", async function () {
    const tx = await factory.createElection("Test Election");
    const receipt = await tx.wait();

    expect(await factory.getElectionCount()).to.equal(1);

    const elections = await factory.getElections();
    expect(elections.length).to.equal(1);
  });

  it("should emit ElectionCreated event", async function () {
    await expect(factory.createElection("Test Election"))
      .to.emit(factory, "ElectionCreated");
  });

  it("should track election info correctly", async function () {
    await factory.createElection("Election 1");
    await factory.connect(voter1).createElection("Election 2");

    const infos = await factory.getElectionInfos();
    expect(infos.length).to.equal(2);
    expect(infos[0].name).to.equal("Election 1");
    expect(infos[0].admin).to.equal(owner.address);
    expect(infos[1].name).to.equal("Election 2");
    expect(infos[1].admin).to.equal(voter1.address);
  });
});

describe("Election", function () {
  let factory, election;
  let admin, voter1, voter2, voter3, nonVoter;

  beforeEach(async function () {
    [admin, voter1, voter2, voter3, nonVoter] = await ethers.getSigners();

    const VotingFactory = await ethers.getContractFactory("VotingFactory");
    factory = await VotingFactory.deploy();
    await factory.waitForDeployment();

    // Create election via factory
    const tx = await factory.createElection("Test Election");
    const receipt = await tx.wait();

    const elections = await factory.getElections();
    const Election = await ethers.getContractFactory("Election");
    election = Election.attach(elections[0]);
  });

  describe("Setup", function () {
    it("should have correct initial state", async function () {
      expect(await election.electionName()).to.equal("Test Election");
      expect(await election.admin()).to.equal(admin.address);
      expect(await election.state()).to.equal(0); // Created
      expect(await election.totalVotes()).to.equal(0);
    });

    it("should allow admin to add candidates", async function () {
      await election.addCandidate("Alice");
      await election.addCandidate("Bob");

      expect(await election.getCandidateCount()).to.equal(2);

      const candidates = await election.getCandidates();
      expect(candidates[0].name).to.equal("Alice");
      expect(candidates[1].name).to.equal("Bob");
    });

    it("should emit CandidateAdded event", async function () {
      await expect(election.addCandidate("Alice"))
        .to.emit(election, "CandidateAdded")
        .withArgs(0, "Alice");
    });

    it("should not allow non-admin to add candidates", async function () {
      await expect(
        election.connect(voter1).addCandidate("Alice")
      ).to.be.revertedWith("Only admin can perform this action");
    });

    it("should allow admin to register voters", async function () {
      await election.registerVoter(voter1.address);
      expect(await election.isVoterRegistered(voter1.address)).to.be.true;
      expect(await election.getRegisteredVoterCount()).to.equal(1);
    });

    it("should not allow duplicate voter registration", async function () {
      await election.registerVoter(voter1.address);
      await expect(
        election.registerVoter(voter1.address)
      ).to.be.revertedWith("Voter already registered");
    });
  });

  describe("Voting", function () {
    beforeEach(async function () {
      await election.addCandidate("Alice");
      await election.addCandidate("Bob");
      await election.addCandidate("Charlie");
      await election.registerVoter(voter1.address);
      await election.registerVoter(voter2.address);
      await election.registerVoter(voter3.address);
      await election.startElection();
    });

    it("should allow registered voter to vote", async function () {
      await election.connect(voter1).vote(0);
      expect(await election.hasVoterVoted(voter1.address)).to.be.true;
      expect(await election.totalVotes()).to.equal(1);

      const candidate = await election.getCandidate(0);
      expect(candidate.voteCount).to.equal(1);
    });

    it("should emit VoteCast event", async function () {
      await expect(election.connect(voter1).vote(1))
        .to.emit(election, "VoteCast")
        .withArgs(voter1.address, 1);
    });

    it("should prevent double voting", async function () {
      await election.connect(voter1).vote(0);
      await expect(
        election.connect(voter1).vote(1)
      ).to.be.revertedWith("You have already voted");
    });

    it("should prevent unregistered voters from voting", async function () {
      await expect(
        election.connect(nonVoter).vote(0)
      ).to.be.revertedWith("You are not a registered voter");
    });

    it("should prevent voting for invalid candidate", async function () {
      await expect(
        election.connect(voter1).vote(99)
      ).to.be.revertedWith("Invalid candidate ID");
    });

    it("should not allow adding candidates during voting", async function () {
      await expect(
        election.addCandidate("Dave")
      ).to.be.revertedWith("Invalid election state for this action");
    });

    it("should tally votes correctly", async function () {
      await election.connect(voter1).vote(0); // Alice
      await election.connect(voter2).vote(0); // Alice
      await election.connect(voter3).vote(1); // Bob

      const candidates = await election.getCandidates();
      expect(candidates[0].voteCount).to.equal(2); // Alice
      expect(candidates[1].voteCount).to.equal(1); // Bob
      expect(candidates[2].voteCount).to.equal(0); // Charlie
      expect(await election.totalVotes()).to.equal(3);
    });
  });

  describe("Election Lifecycle", function () {
    beforeEach(async function () {
      await election.addCandidate("Alice");
      await election.addCandidate("Bob");
      await election.registerVoter(voter1.address);
      await election.registerVoter(voter2.address);
    });

    it("should not start without candidates", async function () {
      const VotingFactory = await ethers.getContractFactory("VotingFactory");
      const newFactory = await VotingFactory.deploy();
      await newFactory.waitForDeployment();
      const tx = await newFactory.createElection("Empty");
      await tx.wait();
      const elections = await newFactory.getElections();
      const Election = await ethers.getContractFactory("Election");
      const emptyElection = Election.attach(elections[0]);

      await expect(
        emptyElection.startElection()
      ).to.be.revertedWith("Must have at least one candidate");
    });

    it("should transition through states correctly", async function () {
      expect(await election.state()).to.equal(0); // Created

      await election.startElection();
      expect(await election.state()).to.equal(1); // Voting

      await election.endElection();
      expect(await election.state()).to.equal(2); // Ended
    });

    it("should prevent voting after election ends", async function () {
      await election.startElection();
      await election.connect(voter1).vote(0);
      await election.endElection();

      await expect(
        election.connect(voter2).vote(1)
      ).to.be.revertedWith("Invalid election state for this action");
    });

    it("should return winner after election ends", async function () {
      await election.startElection();
      await election.connect(voter1).vote(0); // Alice
      await election.connect(voter2).vote(0); // Alice
      await election.endElection();

      const winner = await election.getWinner();
      expect(winner.name).to.equal("Alice");
      expect(winner.voteCount).to.equal(2);
    });

    it("should not allow non-admin to start/end election", async function () {
      await expect(
        election.connect(voter1).startElection()
      ).to.be.revertedWith("Only admin can perform this action");

      await election.startElection();

      await expect(
        election.connect(voter1).endElection()
      ).to.be.revertedWith("Only admin can perform this action");
    });
  });
});
