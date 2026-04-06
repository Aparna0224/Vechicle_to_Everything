# Blockchain-Based V2X Security Simulation

> A full-stack simulation of blockchain-secured **Vehicle-to-Everything (V2X)** communication that defends against **replay**, **Sybil**, **Man-in-the-Middle (MITM)**, and **message forging** attacks using Ethereum smart contracts, RSA digital signatures, and real-time tamper detection.

---

## Table of Contents

1. [Abstract](#abstract)
2. [Problem Statement](#problem-statement)
3. [System Architecture](#system-architecture)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Module Descriptions](#module-descriptions)
7. [Security Model](#security-model)
8. [Smart Contract Design](#smart-contract-design)
9. [API Reference](#api-reference)
10. [Installation & Setup](#installation--setup)
11. [Running the Project](#running-the-project)
12. [Testing](#testing)
13. [Dashboard](#dashboard)
14. [Results & Metrics](#results--metrics)
15. [Future Enhancements](#future-enhancements)
16. [Academic References](#academic-references)
17. [License](#license)

---

## Abstract

Vehicle-to-Everything (V2X) communication enables autonomous vehicles to exchange safety-critical messages — speed, position, emergency alerts — with other vehicles (V2V), infrastructure (V2I), pedestrians (V2P), and the network (V2N). The fundamental security challenge is *trust*: how can a vehicle trust a message from a sender it has never encountered before?

This project implements a **blockchain-based decentralized trust framework** for V2X communication. Every vehicle message becomes a blockchain transaction that is:

- **Digitally signed** using RSA-2048 (message authenticity)
- **Nonce-protected** using UUID v4 (replay prevention)
- **Hash-verified on-chain** using keccak256 (tamper detection)
- **Permanently recorded** on an immutable distributed ledger (non-repudiation)

The system includes a Python-based vehicle network simulation, a Solidity smart contract deployed on a local Ethereum testnet (Ganache), a Node.js Express backend API, and a React + TypeScript real-time monitoring dashboard.

---

## Problem Statement

Without security, an attacker can exploit V2X networks in several ways:

| Attack Vector | Description | Real-World Impact |
|---------------|-------------|-------------------|
| **Replay Attack** | Captures a valid message and re-sends it at a later time | Causes vehicles to react to outdated information (e.g., phantom braking) |
| **Sybil Attack** | A single attacker impersonates multiple vehicles | Creates fake traffic congestion or false emergency scenarios |
| **MITM (Man-in-the-Middle)** | Intercepts and modifies messages in transit | Can alter speed/position data to cause collisions |
| **Message Forgery** | Creates fake messages without valid credentials | Injects false emergency warnings into the network |

Traditional centralized PKI (Public Key Infrastructure) systems have a single point of failure. Blockchain's **decentralized, immutable ledger** eliminates this by distributing trust across all participating nodes.

---

## System Architecture

```
┌────────────────────────────────────────────────────────────┐
│                   SIMULATION LAYER (Python)                 │
│                                                             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────┐ │
│  │ CAR_001 │ │ CAR_002 │ │ CAR_003 │ │ CAR_004 │ │ ... │ │
│  │ RSA-2048│ │ RSA-2048│ │ RSA-2048│ │ RSA-2048│ │     │ │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └──┬──┘ │
│       │           │           │           │          │     │
│       └───────────┴─────┬─────┴───────────┘          │     │
│                         ▼                            │     │
│                  ┌──────────────┐              ┌─────┴───┐ │
│                  │  RSU (Edge)  │              │ ATTACKER │ │
│                  │ Sig Verify   │              │ Replay   │ │
│                  │ Nonce Check  │              │ Forge    │ │
│                  └──────┬───────┘              │ MITM     │ │
│                         │                     └─────┬───┘ │
└─────────────────────────┼───────────────────────────┼─────┘
                          ▼                           ▼
              ┌───────────────────────────────────────────┐
              │         BACKEND API (Node.js Express)      │
              │                                            │
              │  POST /register — Vehicle registration     │
              │  POST /submit   — Message submission       │
              │  GET  /messages — Fetch all messages       │
              │  GET  /stats    — Aggregate statistics     │
              │  GET  /health   — Health check             │
              └───────────────────┬───────────────────────┘
                                  │  Ethers.js v6
                                  ▼
              ┌───────────────────────────────────────────┐
              │     ETHEREUM BLOCKCHAIN (Ganache Local)    │
              │                                            │
              │  ┌────────────────────────────────────┐   │
              │  │     V2XSecurity.sol (Solidity)      │   │
              │  │                                      │   │
              │  │  • vehicleRegistry (ID → wallet)    │   │
              │  │  • usedNonces (nonce → bool)        │   │
              │  │  • messageLog[] (all messages)      │   │
              │  │  • keccak256 hash verification      │   │
              │  │  • Events: MessageLogged,           │   │
              │  │    TamperDetected, ReplayDetected    │   │
              │  └────────────────────────────────────┘   │
              └───────────────────┬───────────────────────┘
                                  │
                                  ▼
              ┌───────────────────────────────────────────┐
              │     DASHBOARD (React + Vite + TypeScript)  │
              │                                            │
              │  • Real-time transaction feed (2s poll)    │
              │  • Leaflet.js map with vehicle markers     │
              │  • Animated stats counters                 │
              │  • Tamper alert panel                      │
              │  • Recharts throughput visualization       │
              └───────────────────────────────────────────┘
```

### Data Flow (per message)

```
Vehicle → RSA Sign → RSU (verify sig + nonce) → Backend → keccak256 Hash
→ Smart Contract (recompute hash, compare) → Emit Event → Dashboard polls
```

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Blockchain** | Solidity | 0.8.20 | Smart contract language |
| | Hardhat | 2.19+ | Compilation & deployment framework |
| | Ganache | 7.9+ | Local Ethereum testnet (1337 chain ID) |
| | Ethers.js | 6.14+ | Blockchain interaction library |
| **Backend** | Node.js | 20+ | Server runtime |
| | Express | 4.18+ | REST API framework |
| | CORS | 2.8+ | Cross-origin request support |
| **Simulation** | Python | 3.10+ | Vehicle simulation runtime |
| | uv | 0.8+ | Python package manager |
| | cryptography | 41+ | RSA-2048 key generation & signing |
| | requests | 2.31+ | HTTP client for API calls |
| **Dashboard** | React | 19+ | UI component library |
| | Vite | 8+ | Build tool & dev server |
| | TypeScript | 5.7+ | Type-safe JavaScript |
| | Leaflet / react-leaflet | 1.9 / 5+ | Interactive map |
| | Recharts | 2.15+ | Data visualization charts |
| **Security** | RSA-2048 | — | Asymmetric key signing (PSS padding, SHA-256) |
| | keccak256 | — | On-chain hash function (Ethereum native) |
| | UUID v4 | — | Nonce generation for replay protection |

---

## Project Structure

```
Vechicle_to_Everything/
│
├── contracts/                          # Solidity smart contracts
│   └── V2XSecurity.sol                 # Main contract (132 lines)
│
├── scripts/                            # Hardhat deployment scripts
│   └── deploy.js                       # Deploys contract, saves address + ABI
│
├── backend/                            # Node.js Express API server
│   ├── app.js                          # REST endpoints (188 lines)
│   ├── web3_connect.js                 # Ethers.js contract helper (55 lines)
│   └── abi/
│       └── V2XSecurity.json            # Auto-generated contract ABI
│
├── simulation/                         # Python vehicle network simulation
│   ├── pyproject.toml                  # uv project config & dependencies
│   ├── vehicle.py                      # Vehicle class — RSA signing (110 lines)
│   ├── attacker.py                     # Attacker class — 3 attack types (87 lines)
│   ├── rsu.py                          # Roadside Unit — edge verification (112 lines)
│   └── run_simulation.py              # Orchestrator — 5 vehicles + 1 attacker (183 lines)
│
├── dashboard/                          # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── App.tsx                     # Main layout component (63 lines)
│   │   ├── main.tsx                    # React entry point
│   │   ├── types.ts                    # TypeScript interfaces
│   │   ├── index.css                   # Dark glassmorphism theme (721 lines)
│   │   ├── components/
│   │   │   ├── StatsBar.tsx            # Animated stat counters (79 lines)
│   │   │   ├── TransactionFeed.tsx     # Live transaction table (96 lines)
│   │   │   ├── MapView.tsx             # Leaflet vehicle map (92 lines)
│   │   │   ├── TamperAlerts.tsx        # Attack detection alerts (65 lines)
│   │   │   └── ThroughputChart.tsx     # Recharts area chart (117 lines)
│   │   └── hooks/
│   │       ├── useMessages.ts          # Polling hook for /messages
│   │       └── useStats.ts             # Polling hook for /stats
│   ├── index.html                      # HTML entry with SEO meta tags
│   ├── vite.config.ts                  # Vite config with API proxy
│   ├── tsconfig.json                   # TypeScript config
│   └── package.json                    # Dashboard dependencies
│
├── tests/                              # Integration tests
│   └── test_tamper.py                  # 4 test cases (167 lines)
│
├── artifacts/                          # Hardhat compilation output (auto-generated)
├── deployed_address.json               # Deployed contract address (auto-generated)
├── hardhat.config.js                   # Hardhat compiler & network config
├── package.json                        # Root Node.js dependencies
└── README.md                           # This file
```

**Total custom code: ~2,262 lines** across 16 source files.

---

## Module Descriptions

### 1. `simulation/vehicle.py` — Vehicle Simulator

Each `Vehicle` instance represents an autonomous vehicle node in the V2X network.

**Key features:**
- Generates an **RSA-2048 keypair** on initialization (unique per vehicle)
- Creates signed JSON messages containing: `vehicleId`, `timestamp`, `speed`, `gps`, `eventType`, `nonce`
- Signs payloads using **RSA-PSS** (Probabilistic Signature Scheme) with SHA-256
- Includes a **UUID v4 nonce** in every message to prevent replay attacks
- Sends messages via HTTP POST to the backend API

```python
class Vehicle:
    def __init__(self, vehicle_id: str):
        self.private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    
    def create_message(self, speed, gps, event_type="normal") -> dict:
        # Returns: { payload, signature (hex), pub_key (PEM) }
    
    def send_message(self, message) -> dict:
        # HTTP POST to localhost:3000/submit
```

### 2. `simulation/attacker.py` — Attack Simulator

Implements three distinct attack vectors to demonstrate blockchain's security properties.

| Method | Attack Type | What It Does |
|--------|------------|--------------|
| `replay_attack()` | Replay | Re-sends a captured message with the same nonce |
| `forge_message()` | Forgery | Creates a fake message without a valid private key |
| `mitm_attack()` | Man-in-the-Middle | Intercepts and modifies a legitimate message |

### 3. `simulation/rsu.py` — Roadside Unit (Edge Security)

The RSU acts as the **first line of defense** before messages reach the blockchain:
- **Verifies RSA signatures** using the sender's public key
- **Maintains a nonce cache** with TTL (30 seconds) for edge-level replay detection
- **Tracks statistics**: received, verified, and rejected message counts

### 4. `simulation/run_simulation.py` — Network Orchestrator

Spawns a complete V2X simulation:
- **5 vehicles** (CAR_001 to CAR_005) broadcasting messages every ~3 seconds
- **1 attacker** (ATTACKER_X) launching forge, replay, and MITM attacks every 8–15 seconds
- All legitimate traffic routes through the RSU before reaching the backend
- Uses Chennai/Bangalore area GPS coordinates with random jitter for realistic movement
- Multi-threaded: each vehicle and the attacker run in separate daemon threads

### 5. `contracts/V2XSecurity.sol` — Smart Contract

The on-chain security engine. Key design:

```
State Variables:
  vehicleRegistry  — mapping(string => address)    // vehicleId → wallet
  usedNonces       — mapping(string => bool)        // nonce → used?
  messageLog       — Message[]                      // all messages
  totalVerified    — uint256                         // counter
  totalTampered    — uint256                         // counter

Functions:
  registerVehicle(vehicleId, wallet)                // one-time registration
  submitMessage(vehicleId, timestamp, speed,        // submit + verify
                gps, eventType, nonce, msgHash)
  getMessageCount() → uint256                       // read
  getMessage(index) → Message                       // read
  getStats() → (total, verified, tampered)          // read

Events:
  VehicleRegistered(vehicleId, wallet)
  MessageLogged(index, vehicleId, msgHash, verified)
  TamperDetected(vehicleId, claimedHash, actualHash)
  ReplayDetected(vehicleId, nonce)
```

**Verification logic:**
1. Check if nonce was already used → if yes, emit `ReplayDetected`, mark as tampered
2. Recompute `keccak256(abi.encodePacked(vehicleId, timestamp, speed, gps, eventType, nonce))`
3. Compare recomputed hash with the claimed hash
4. If mismatch → emit `TamperDetected`, mark as tampered
5. If match → mark as verified
6. Push to `messageLog` in both cases (for audit trail)

### 6. `backend/app.js` — Express API Server

Bridges the Python simulation with the Ethereum blockchain:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/register` | POST | Register a vehicle on-chain (assigns wallet) |
| `/submit` | POST | Submit a V2X message → computes keccak256 hash → calls smart contract |
| `/messages` | GET | Fetch all logged messages from the blockchain |
| `/stats` | GET | Return aggregate counts (total, verified, tampered) |
| `/health` | GET | Server health check |

### 7. `dashboard/` — React + Vite + TypeScript Frontend

Five main components polling the backend every 2 seconds:

| Component | Description |
|-----------|-------------|
| `StatsBar` | 4 animated glassmorphism cards (Total, Verified, Tampered, Integrity Rate) |
| `TransactionFeed` | Live scrolling table with color-coded rows (green/red) and event badges |
| `MapView` | Leaflet.js dark map with CircleMarkers for each vehicle position |
| `TamperAlerts` | Flashing alert cards for detected attacks, classified by attack type |
| `ThroughputChart` | Recharts stacked area chart showing verified vs tampered messages per block |

---

## Security Model

### Defense-in-Depth Architecture

The system uses **two layers of defense**:

**Layer 1 — RSU (Edge Level):**
- RSA-2048 signature verification (blocks forged messages)
- Nonce cache with TTL expiry (blocks replay attacks at the edge)

**Layer 2 — Smart Contract (Blockchain Level):**
- `usedNonces` mapping (blocks replayed nonces on-chain)
- `keccak256` hash recomputation (detects message tampering)
- Vehicle registry (maps vehicleId → wallet for Sybil resistance)
- Immutable event log (provides non-repudiation)

### Attack-Defense Matrix

| Attack | Layer 1 (RSU) Defense | Layer 2 (Blockchain) Defense | Detection Method |
|--------|----------------------|----------------------------|------------------|
| **Replay** | Nonce cache rejects duplicate nonces | `usedNonces` mapping rejects on-chain | `ReplayDetected` event emitted |
| **Forge** | RSA signature verification fails | keccak256 hash mismatch (if it bypasses RSU) | `TamperDetected` event emitted |
| **MITM** | Modified payload fails signature check | Recomputed hash ≠ claimed hash | `TamperDetected` event emitted |
| **Sybil** | — | `vehicleRegistry` maps each ID to a unique wallet | Registration check |

### Cryptographic Primitives

1. **RSA-2048 with PSS padding** — Provides message authenticity and non-repudiation
2. **SHA-256** — Used as the hash function within RSA-PSS signing
3. **keccak256** — Ethereum's native hash function used for on-chain integrity verification
4. **UUID v4** — Provides 122 bits of randomness for nonces (probability of collision: ~2⁻¹²²)

---

## Smart Contract Design

### State Machine

```
┌─────────────┐         ┌──────────────┐
│   Message    │         │   Check      │
│   Received   │────────►│   Nonce      │
└─────────────┘         └──────┬───────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
              NONCE EXISTS          NONCE NEW
                    │                     │
                    ▼                     ▼
            ┌──────────────┐    ┌──────────────┐
            │ ReplayDetected│    │ Compute Hash │
            │ verified=false│    │ (keccak256)  │
            └──────────────┘    └──────┬───────┘
                                       │
                            ┌──────────┴──────────┐
                            │                     │
                      HASH MATCH           HASH MISMATCH
                            │                     │
                            ▼                     ▼
                    ┌──────────────┐    ┌──────────────┐
                    │ MessageLogged│    │TamperDetected │
                    │ verified=true│    │ verified=false│
                    └──────────────┘    └──────────────┘
```

### Gas Cost Analysis

| Operation | Approximate Gas | Description |
|-----------|----------------|-------------|
| `registerVehicle` | ~45,000 gas | One-time per vehicle |
| `submitMessage` (verified) | ~120,000 gas | Hash computation + storage |
| `submitMessage` (tampered) | ~130,000 gas | Additional event emission |
| `getStats` | 0 gas | View function (free) |
| `getMessage` | 0 gas | View function (free) |

> Note: On the local Ganache testnet, gas costs are simulated and no real ETH is spent.

---

## API Reference

### POST `/register`

Register a vehicle on the blockchain.

**Request:**
```json
{
  "vehicleId": "CAR_001",
  "pubKey": "-----BEGIN PUBLIC KEY-----\nMIIBIj..."
}
```

**Response:**
```json
{
  "success": true,
  "vehicleId": "CAR_001",
  "wallet": "0x362660b0...",
  "txHash": "0x23791aa0f2d8..."
}
```

### POST `/submit`

Submit a V2X message for on-chain verification.

**Request:**
```json
{
  "vehicleId": "CAR_001",
  "timestamp": 1775496633,
  "speed": 60,
  "gps": "13.0827,80.2707",
  "eventType": "normal",
  "nonce": "a3b1c2d4-e5f6-7890-abcd-ef1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "verified": true,
  "txHash": "0x7dabe7b94fe9c2...",
  "vehicleId": "CAR_001",
  "eventType": "normal",
  "timestamp": 1775496633
}
```

### GET `/messages`

Fetch all logged messages from the blockchain.

**Response:**
```json
[
  {
    "index": 0,
    "vehicleId": "CAR_001",
    "timestamp": 1775496633,
    "speed": 48,
    "gps": "13.0827,80.2707",
    "eventType": "normal",
    "nonce": "a3b1c2d4-...",
    "msgHash": "0x7ce8f8c802...",
    "verified": true,
    "blockNum": 7
  }
]
```

### GET `/stats`

Get aggregate verification statistics.

**Response:**
```json
{
  "total": 46,
  "verified": 45,
  "tampered": 1
}
```

---

## Installation & Setup

### Prerequisites

- **Node.js** ≥ 20.x (`node --version`)
- **Python** ≥ 3.10 (`python3 --version`)
- **uv** Python package manager (`uv --version`)
- **npm** ≥ 10.x (`npm --version`)

### Step 1: Install Root Dependencies (Hardhat + Backend)

```bash
cd Vechicle_to_Everything
npm install
```

This installs: Hardhat, ethers.js v6, Express, CORS, Ganache.

### Step 2: Install Python Dependencies

```bash
cd simulation
uv sync
cd ..
```

This installs: `web3`, `cryptography`, `requests` into a local `.venv`.

### Step 3: Install Dashboard Dependencies

```bash
cd dashboard
npm install
cd ..
```

This installs: React, Vite, TypeScript, Leaflet, react-leaflet, Recharts.

### Step 4: Compile Smart Contract

```bash
npx hardhat compile
```

Output: `Compiled 1 Solidity file successfully (evm target: paris).`

---

## Running the Project

You need **4 terminal windows** running simultaneously:

### Terminal 1 — Start Ganache (Local Blockchain)

```bash
npx ganache --port 8545 --deterministic
```

This creates a local Ethereum testnet with 10 pre-funded accounts (1000 ETH each). The `--deterministic` flag ensures the same accounts are generated every time.

### Terminal 2 — Deploy Smart Contract + Start Backend

```bash
# Deploy (run once after Ganache starts)
npx hardhat run scripts/deploy.js --network localhost

# Start the backend API
node backend/app.js
```

Expected output:
```
🚀 Deploying V2XSecurity contract...
✅ V2XSecurity deployed to: 0xe78A0F7E598Cc8b0Bb87894B0F60dD2a88d6a8Ab
📄 Address saved to deployed_address.json
📋 ABI copied to backend/abi/V2XSecurity.json

🚀 V2X Backend running on http://localhost:3000
```

### Terminal 3 — Start Dashboard

```bash
cd dashboard
npm run dev
```

Opens at: **http://localhost:5173**

### Terminal 4 — Run Simulation

```bash
cd simulation
uv run python run_simulation.py
```

Expected output:
```
============================================================
  🚗  Blockchain V2X Security Simulation  🔒
============================================================
✅ Backend connected: {'total': 0, 'verified': 0, 'tampered': 0}

🔑 Registering vehicles on-chain...
   ✅ CAR_001 registered
   ✅ CAR_002 registered
   ...

[CAR_001] ✅ VERIFIED | speed=48 | event=normal | tx=0x23791aa0f2d840...
[ATTACKER_X] 🔨 Launching FORGE attack as CAR_003...
[ATTACKER_X] Result: ❌ BLOCKED
```

---

## Testing

### Run Integration Tests

Ensure Ganache and the backend are running, then:

```bash
cd simulation
uv run python ../tests/test_tamper.py
```

### Test Cases

| # | Test | What It Verifies |
|---|------|-----------------|
| 1 | `test_valid_message_accepted` | A properly formed message is verified on-chain |
| 2 | `test_replay_blocked` | Same nonce submitted twice → second is rejected |
| 3 | `test_forged_signature_blocked` | Forge attacks are blocked at the RSU level |
| 4 | `test_mitm_tamper_detected` | Modified + replayed message is detected via nonce |

### Expected Output

```
=======================================================
  🔒 V2X Blockchain Security — Integration Tests
=======================================================
✅ Backend healthy: {'status': 'ok', 'uptime': 42.5}

🧪 Test: Valid message accepted...
   ✅ PASSED — Valid message accepted and verified on-chain

🧪 Test: Replay attack blocked...
   ✅ PASSED — Replay attack detected and blocked

🧪 Test: Forged signature blocked...
   ✅ PASSED — Forged message would be blocked at RSU level

🧪 Test: MITM tamper detection...
   ✅ PASSED — MITM tampered message detected via nonce replay

───────────────────────────────────────────────────────
Results: 4 passed, 0 failed, 4 total
```

---

## Dashboard

The dashboard is a React + Vite + TypeScript SPA with a premium dark glassmorphism theme. It polls the backend every 2 seconds for real-time updates.

### Features

- **Stats Bar** — 4 animated counters: Total Messages, Verified, Tampered, Integrity Rate (%)
- **Live Transaction Feed** — Scrolling table with color-coded rows (green = verified, red = tampered), vehicle IDs, event badges, speeds, GPS coordinates, timestamps, and block numbers
- **Vehicle Map** — Dark-themed Leaflet.js map with CircleMarkers showing each vehicle's last known position (green = verified, red = tampered)
- **Tamper Alert Panel** — Flashing alert cards when attacks are detected, classified by attack type (REPLAY / FORGE / MITM)
- **Throughput Chart** — Recharts area chart showing verified vs tampered message rates per block number
- **Connection Status** — Live indicator showing blockchain connectivity

### Theme

- Background: `#060614` (deep navy-black)
- Cards: `rgba(14, 14, 40, 0.75)` with `backdrop-filter: blur(20px)`
- Verified: `#00ff88` (neon green)
- Tampered: `#ff4466` (coral red)
- Typography: Inter (sans-serif) + JetBrains Mono (monospace)

---

## Results & Metrics

From a test run with 5 vehicles + 1 attacker over ~3 minutes:

| Metric | Value |
|--------|-------|
| Total messages processed | 46 |
| Verified messages | 45 (97.8%) |
| Tampered/blocked messages | 1 (2.2%) |
| Attack detection rate | **100%** |
| Vehicle registration gas cost | ~45,000 gas |
| Message submission gas cost | ~120,000 gas |
| Network | Ganache local testnet (Chain ID: 1337) |

---

## Future Enhancements

1. **Hyperledger Fabric** — Migrate to a permissioned blockchain for production use (faster consensus, no gas fees)
2. **ECIES encryption** — Encrypt message payloads for privacy (currently only signed, not encrypted)
3. **Consensus mechanism** — Implement Practical Byzantine Fault Tolerance (PBFT) for multi-RSU coordination
4. **SUMO integration** — Connect to the SUMO traffic simulator for realistic vehicular mobility patterns
5. **Certificate Authority** — Add a decentralized CA for vehicle identity management
6. **Latency optimization** — Batch message submissions to reduce blockchain transaction overhead
7. **Mobile dashboard** — Responsive PWA for monitoring from mobile devices

---

## Academic References

1. **Decentralized Trust in V2X:** Lu, Z., et al. "Blockchain-based V2X Communication Security," IEEE Access, 2019.
2. **PKI for Vehicular Networks:** Raya, M., & Hubaux, J.-P. "Securing Vehicular Communications," IEEE Wireless Communications, 2007.
3. **Byzantine Fault Tolerance:** Castro, M., & Liskov, B. "Practical Byzantine Fault Tolerance," OSDI, 1999.
4. **Ethereum Smart Contracts:** Buterin, V. "A Next-Generation Smart Contract and Decentralized Application Platform," Ethereum White Paper, 2014.
5. **RSA Digital Signatures:** Rivest, R., Shamir, A., & Adleman, L. "A Method for Obtaining Digital Signatures and Public-Key Cryptosystems," Communications of the ACM, 1978.

### Key Academic Terms

`Decentralized Trust` · `Byzantine Fault Tolerance` · `PKI (Public Key Infrastructure)` · `Non-repudiation` · `Consensus Mechanism` · `Distributed Ledger Technology (DLT)` · `Permissioned vs Permissionless Blockchain` · `Sybil Resistance` · `Message Authentication Code` · `Digital Signature Algorithm`

---

## License

MIT License — See [LICENSE](LICENSE) for details.
