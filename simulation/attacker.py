"""
attacker.py — V2X Attack Simulator

Simulates three attack vectors against the V2X network:
  1. Replay Attack  — re-sends a captured message (same nonce → blocked)
  2. Forge Attack   — creates a fake message with invalid signature
  3. MITM Attack    — intercepts and modifies a legitimate message (hash mismatch)
"""

import time
import copy
import uuid
import requests

BACKEND_URL = "http://localhost:3000"


class Attacker:
    """Simulates a malicious actor attacking the V2X network."""

    def __init__(self, attacker_id: str = "ATTACKER_X"):
        self.attacker_id = attacker_id

    def replay_attack(self, captured_message: dict) -> dict:
        """
        Replay Attack: re-send an already-accepted message.
        The nonce is the same, so the smart contract will reject it.
        """
        print(f"[{self.attacker_id}] 🔄 Launching REPLAY attack...")
        replayed = copy.deepcopy(captured_message)
        # Keep the same nonce — the chain will detect the duplicate
        return replayed

    def forge_message(self, target_vehicle_id: str) -> dict:
        """
        Forge Attack: create a fake message pretending to be another vehicle.
        The hash won't match because we'll send a bogus hash.
        """
        print(f"[{self.attacker_id}] 🔨 Launching FORGE attack as {target_vehicle_id}...")
        return {
            "vehicleId": target_vehicle_id,
            "timestamp": int(time.time()),
            "speed": 0,
            "gps": "0.0000,0.0000",
            "eventType": "emergency_brake",
            "nonce": str(uuid.uuid4()),
            "forged": True,  # flag for our logging, not sent to chain
        }

    def mitm_attack(self, captured_message: dict) -> dict:
        """
        Man-in-the-Middle Attack: intercept a valid message and modify its
        payload (speed, event). The on-chain hash recomputation will fail.
        """
        print(f"[{self.attacker_id}] 🕵️ Launching MITM attack...")
        modified = copy.deepcopy(captured_message)
        # Tamper with the payload
        modified["speed"] = 0
        modified["eventType"] = "emergency_brake"
        modified["gps"] = "0.0000,0.0000"
        # Keep the original nonce so it looks like the same message
        # but the hash will mismatch on-chain
        return modified

    def send_attack(self, payload: dict) -> dict | None:
        """Send an attack payload to the backend."""
        try:
            # Strip our internal 'forged' flag before sending
            to_send = {k: v for k, v in payload.items() if k != "forged"}
            resp = requests.post(
                f"{BACKEND_URL}/submit",
                json=to_send,
                timeout=10,
            )
            result = resp.json()
            status = "❌ BLOCKED" if not result.get("verified", True) else "⚠️ ACCEPTED (should not happen)"
            print(f"[{self.attacker_id}] Result: {status}")
            return result
        except requests.RequestException as e:
            print(f"[{self.attacker_id}] ❌ Send failed: {e}")
            return None


if __name__ == "__main__":
    attacker = Attacker()
    fake = attacker.forge_message("CAR_001")
    print(f"Forged message: {fake}")
