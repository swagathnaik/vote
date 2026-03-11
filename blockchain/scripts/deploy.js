const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying VotingFactory...");

  const VotingFactory = await hre.ethers.getContractFactory("VotingFactory");
  const factory = await VotingFactory.deploy();
  await factory.waitForDeployment();

  const factoryAddress = await factory.getAddress();
  console.log(`VotingFactory deployed to: ${factoryAddress}`);

  // Copy ABIs and deployment info to client
  const clientAbiDir = path.join(__dirname, "../../client/src/abi");
  if (!fs.existsSync(clientAbiDir)) {
    fs.mkdirSync(clientAbiDir, { recursive: true });
  }

  // Copy VotingFactory ABI
  const factoryArtifact = require("../artifacts/contracts/VotingFactory.sol/VotingFactory.json");
  fs.writeFileSync(
    path.join(clientAbiDir, "VotingFactory.json"),
    JSON.stringify({ abi: factoryArtifact.abi }, null, 2)
  );

  // Copy Election ABI
  const electionArtifact = require("../artifacts/contracts/Election.sol/Election.json");
  fs.writeFileSync(
    path.join(clientAbiDir, "Election.json"),
    JSON.stringify({ abi: electionArtifact.abi }, null, 2)
  );

  // Write deployment addresses
  const deploymentInfo = {
    factoryAddress: factoryAddress,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(clientAbiDir, "deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Also copy to server
  const serverAbiDir = path.join(__dirname, "../../server/abi");
  if (!fs.existsSync(serverAbiDir)) {
    fs.mkdirSync(serverAbiDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(serverAbiDir, "VotingFactory.json"),
    JSON.stringify({ abi: factoryArtifact.abi }, null, 2)
  );
  fs.writeFileSync(
    path.join(serverAbiDir, "Election.json"),
    JSON.stringify({ abi: electionArtifact.abi }, null, 2)
  );
  fs.writeFileSync(
    path.join(serverAbiDir, "deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("ABIs and deployment info copied to client/src/abi/ and server/abi/");
  console.log("\nDeployment complete!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
