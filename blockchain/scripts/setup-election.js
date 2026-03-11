const hre = require("hardhat");

async function main() {
  const accounts = await hre.ethers.getSigners();
  // Account 5 is the admin (0x9965...)
  const admin = accounts[5];
  console.log("Admin:", admin.address);

  const deploymentInfo = require("../../server/abi/deployment.json");
  const factoryABI = require("../../server/abi/VotingFactory.json").abi;
  const electionABI = require("../../server/abi/Election.json").abi;

  const factory = new hre.ethers.Contract(deploymentInfo.factoryAddress, factoryABI, admin);

  // Create new election
  let tx = await factory.createElection("College Election");
  await tx.wait();
  console.log("Created 'College Election'");

  // Get new election address
  const infos = await factory.getElectionInfos();
  const newInfo = infos[infos.length - 1];
  console.log("Election address:", newInfo.electionAddress);

  const election = new hre.ethers.Contract(newInfo.electionAddress, electionABI, admin);

  // Add candidates
  tx = await election.addCandidate("Alice");
  await tx.wait();
  console.log("Added candidate: Alice");

  tx = await election.addCandidate("Bob");
  await tx.wait();
  console.log("Added candidate: Bob");

  tx = await election.addCandidate("Charlie");
  await tx.wait();
  console.log("Added candidate: Charlie");

  // Register voters (Accounts 0-4)
  const voterAccounts = [0, 1, 2, 3, 4];
  for (const i of voterAccounts) {
    tx = await election.registerVoter(accounts[i].address);
    await tx.wait();
    console.log(`Registered voter Account ${i}: ${accounts[i].address}`);
  }

  // Start election
  tx = await election.startElection();
  await tx.wait();
  console.log("\n✅ Election started! Voters can now cast votes.\n");

  console.log("To vote as different people, import these private keys into MetaMask:");
  console.log("Account 0:", "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80");
  console.log("Account 1:", "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d");
  console.log("Account 2:", "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a");
  console.log("Account 3:", "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6");
  console.log("Account 4:", "0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
