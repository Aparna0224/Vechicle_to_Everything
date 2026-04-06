// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title V2XSecurity
 * @notice Blockchain-based V2X message integrity verification.
 *         Every vehicle message is hashed on-chain; tampered messages
 *         produce a hash mismatch that is permanently recorded.
 */
contract V2XSecurity {
    // ──────────────────────────────────────────────
    //  Types
    // ──────────────────────────────────────────────
    struct Message {
        string  vehicleId;
        uint256 timestamp;
        int256  speed;
        string  gps;
        string  eventType;
        string  nonce;
        bytes32 msgHash;
        bool    verified;
        uint256 blockNum;
    }

    // ──────────────────────────────────────────────
    //  State
    // ──────────────────────────────────────────────
    mapping(string => address) public vehicleRegistry;   // vehicleId → wallet
    mapping(string => bool)    public usedNonces;         // nonce → used?
    Message[] public messageLog;

    uint256 public totalVerified;
    uint256 public totalTampered;

    // ──────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────
    event VehicleRegistered(string vehicleId, address wallet);
    event MessageLogged(
        uint256 indexed index,
        string  vehicleId,
        bytes32 msgHash,
        bool    verified
    );
    event TamperDetected(
        string  vehicleId,
        bytes32 claimedHash,
        bytes32 actualHash
    );
    event ReplayDetected(string vehicleId, string nonce);

    // ──────────────────────────────────────────────
    //  Vehicle registration
    // ──────────────────────────────────────────────
    function registerVehicle(
        string memory vehicleId,
        address wallet
    ) external {
        vehicleRegistry[vehicleId] = wallet;
        emit VehicleRegistered(vehicleId, wallet);
    }

    // ──────────────────────────────────────────────
    //  Submit a V2X message
    // ──────────────────────────────────────────────
    function submitMessage(
        string  memory vehicleId,
        uint256 timestamp,
        int256  speed,
        string  memory gps,
        string  memory eventType,
        string  memory nonce,
        bytes32 msgHash
    ) external {
        // --- Replay protection ---
        if (usedNonces[nonce]) {
            emit ReplayDetected(vehicleId, nonce);
            // Still log the attempt so the dashboard can display it
            messageLog.push(Message(
                vehicleId, timestamp, speed, gps, eventType,
                nonce, msgHash, false, block.number
            ));
            totalTampered++;
            emit MessageLogged(messageLog.length - 1, vehicleId, msgHash, false);
            return;
        }
        usedNonces[nonce] = true;

        // --- Integrity check: recompute hash and compare ---
        bytes32 recomputed = keccak256(
            abi.encodePacked(vehicleId, timestamp, speed, gps, eventType, nonce)
        );

        bool valid = (recomputed == msgHash);

        if (!valid) {
            emit TamperDetected(vehicleId, msgHash, recomputed);
            totalTampered++;
        } else {
            totalVerified++;
        }

        messageLog.push(Message(
            vehicleId, timestamp, speed, gps, eventType,
            nonce, msgHash, valid, block.number
        ));

        emit MessageLogged(messageLog.length - 1, vehicleId, msgHash, valid);
    }

    // ──────────────────────────────────────────────
    //  Read helpers
    // ──────────────────────────────────────────────
    function getMessageCount() external view returns (uint256) {
        return messageLog.length;
    }

    function getMessage(uint256 index) external view returns (Message memory) {
        require(index < messageLog.length, "Index out of bounds");
        return messageLog[index];
    }

    function getStats() external view returns (
        uint256 total,
        uint256 verified,
        uint256 tampered
    ) {
        return (messageLog.length, totalVerified, totalTampered);
    }
}
