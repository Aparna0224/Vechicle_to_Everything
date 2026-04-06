const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying V2XSecurity contract...");

  const V2XSecurity = await ethers.getContractFactory("V2XSecurity");
  const contract = await V2XSecurity.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`✅ V2XSecurity deployed to: ${address}`);

  // Save the address so the backend can read it
  const deployedInfo = { address, network: "localhost", deployedAt: new Date().toISOString() };
  fs.writeFileSync(
    path.join(__dirname, "..", "deployed_address.json"),
    JSON.stringify(deployedInfo, null, 2)
  );
  console.log("📄 Address saved to deployed_address.json");

  // Copy ABI to backend
  const artifactPath = path.join(
    __dirname, "..", "artifacts", "contracts", "V2XSecurity.sol", "V2XSecurity.json"
  );
  const abiDir = path.join(__dirname, "..", "backend", "abi");
  if (!fs.existsSync(abiDir)) fs.mkdirSync(abiDir, { recursive: true });
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  fs.writeFileSync(
    path.join(abiDir, "V2XSecurity.json"),
    JSON.stringify(artifact.abi, null, 2)
  );
  console.log("📋 ABI copied to backend/abi/V2XSecurity.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
