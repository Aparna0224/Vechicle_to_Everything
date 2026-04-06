/**
 * app.js — V2X Backend API Server
 *
 * Express REST API that bridges the Python vehicle simulators
 * with the Ethereum smart contract on Ganache.
 *
 * Endpoints:
 *   POST /register  — Register a vehicle on-chain
 *   POST /submit    — Submit a V2X message for on-chain verification
 *   GET  /messages  — Fetch all logged messages
 *   GET  /stats     — Aggregate stats (total, verified, tampered)
 */

const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");
const { getContract } = require("./web3_connect");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────────────
//  POST /register — Register a vehicle on-chain
// ─────────────────────────────────────────────────
app.post("/register", async (req, res) => {
  try {
    const { vehicleId, pubKey } = req.body;
    if (!vehicleId) {
      return res.status(400).json({ error: "vehicleId is required" });
    }

    const contract = await getContract();
    // Use a deterministic wallet derived from vehicleId for the demo
    const wallet = ethers.Wallet.createRandom().address;

    const tx = await contract.registerVehicle(vehicleId, wallet);
    await tx.wait();

    console.log(`🔑 Registered ${vehicleId} → ${wallet}`);
    res.json({ success: true, vehicleId, wallet, txHash: tx.hash });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────
//  POST /submit — Submit a V2X message
// ─────────────────────────────────────────────────
app.post("/submit", async (req, res) => {
  try {
    const { vehicleId, timestamp, speed, gps, eventType, nonce } = req.body;

    if (!vehicleId || !nonce) {
      return res
        .status(400)
        .json({ error: "vehicleId and nonce are required" });
    }

    const contract = await getContract();

    // Compute the expected keccak256 hash matching the Solidity logic
    const msgHash = ethers.solidityPackedKeccak256(
      ["string", "uint256", "int256", "string", "string", "string"],
      [vehicleId, timestamp || 0, speed || 0, gps || "", eventType || "normal", nonce]
    );

    const tx = await contract.submitMessage(
      vehicleId,
      timestamp || 0,
      speed || 0,
      gps || "",
      eventType || "normal",
      nonce,
      msgHash
    );
    const receipt = await tx.wait();

    // Check events for verification result
    let verified = true;
    for (const log of receipt.logs) {
      try {
        const parsed = contract.interface.parseLog({
          topics: log.topics,
          data: log.data,
        });
        if (parsed && parsed.name === "TamperDetected") {
          verified = false;
        }
        if (parsed && parsed.name === "ReplayDetected") {
          verified = false;
        }
      } catch {
        // Skip logs we can't parse
      }
    }

    const icon = verified ? "✅" : "❌";
    console.log(
      `${icon} Message from ${vehicleId} | event=${eventType} | verified=${verified}`
    );

    res.json({
      success: true,
      verified,
      txHash: tx.hash,
      vehicleId,
      eventType,
      timestamp,
    });
  } catch (err) {
    console.error("Submit error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────
//  GET /messages — Fetch all logged messages
// ─────────────────────────────────────────────────
app.get("/messages", async (req, res) => {
  try {
    const contract = await getContract();
    const count = await contract.getMessageCount();
    const messages = [];

    for (let i = 0; i < Number(count); i++) {
      const msg = await contract.getMessage(i);
      messages.push({
        index: i,
        vehicleId: msg.vehicleId,
        timestamp: Number(msg.timestamp),
        speed: Number(msg.speed),
        gps: msg.gps,
        eventType: msg.eventType,
        nonce: msg.nonce,
        msgHash: msg.msgHash,
        verified: msg.verified,
        blockNum: Number(msg.blockNum),
      });
    }

    res.json(messages);
  } catch (err) {
    console.error("Messages error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────
//  GET /stats — Aggregate stats
// ─────────────────────────────────────────────────
app.get("/stats", async (req, res) => {
  try {
    const contract = await getContract();
    const [total, verified, tampered] = await contract.getStats();

    res.json({
      total: Number(total),
      verified: Number(verified),
      tampered: Number(tampered),
    });
  } catch (err) {
    console.error("Stats error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────
//  Health check
// ─────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// ─────────────────────────────────────────────────
//  Start server
// ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 V2X Backend running on http://localhost:${PORT}`);
  console.log(`   POST /register  — Register a vehicle`);
  console.log(`   POST /submit    — Submit a V2X message`);
  console.log(`   GET  /messages  — Fetch all messages`);
  console.log(`   GET  /stats     — Get aggregate stats\n`);
});
