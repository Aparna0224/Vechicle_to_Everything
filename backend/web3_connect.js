/**
 * web3_connect.js — Ethers.js contract connection helper
 *
 * Reads the deployed contract address and ABI, returns a ready-to-use
 * contract instance connected to the local Ganache network.
 */

const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

const GANACHE_URL = "http://127.0.0.1:8545";

let _provider = null;
let _contract = null;

function getProvider() {
  if (!_provider) {
    _provider = new ethers.JsonRpcProvider(GANACHE_URL);
  }
  return _provider;
}

async function getContract() {
  if (_contract) return _contract;

  const provider = getProvider();

  // Read deployed address
  const deployedPath = path.join(__dirname, "..", "deployed_address.json");
  if (!fs.existsSync(deployedPath)) {
    throw new Error(
      "deployed_address.json not found. Deploy the contract first:\n" +
        "  npx ganache --port 8545 --deterministic\n" +
        "  npx hardhat run scripts/deploy.js --network localhost"
    );
  }
  const { address } = JSON.parse(fs.readFileSync(deployedPath, "utf8"));

  // Read ABI
  const abiPath = path.join(__dirname, "abi", "V2XSecurity.json");
  if (!fs.existsSync(abiPath)) {
    throw new Error("ABI not found at backend/abi/V2XSecurity.json");
  }
  const abi = JSON.parse(fs.readFileSync(abiPath, "utf8"));

  // Use the first account from Ganache as the signer
  const signer = await provider.getSigner(0);
  _contract = new ethers.Contract(address, abi, signer);

  console.log(`📋 Contract connected at ${address}`);
  return _contract;
}

module.exports = { getProvider, getContract };
