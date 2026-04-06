"""
rsu.py — Roadside Unit (RSU) Simulator

An RSU is edge infrastructure that:
  1. Receives V2X messages from vehicles
  2. Verifies RSA signatures locally (first line of defense)
  3. Checks nonce freshness (edge-level replay detection)
  4. Forwards valid messages to the backend for on-chain logging
"""

import json
import time
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import hashes, serialization


class RoadsideUnit:
    """Simulates a Roadside Unit that pre-validates V2X messages."""

    def __init__(self, rsu_id: str, nonce_ttl: float = 30.0):
        self.rsu_id = rsu_id
        self.nonce_cache: dict[str, float] = {}  # nonce → timestamp
        self.nonce_ttl = nonce_ttl  # seconds before a nonce expires
        self.stats = {"received": 0, "verified": 0, "rejected": 0}

    def _clean_expired_nonces(self):
        """Remove nonces older than TTL."""
        now = time.time()
        expired = [n for n, t in self.nonce_cache.items() if now - t > self.nonce_ttl]
        for n in expired:
            del self.nonce_cache[n]

    def verify_signature(self, message: dict) -> bool:
        """Verify the RSA signature of a V2X message."""
        try:
            pub_key_pem = message.get("pub_key", "")
            if not pub_key_pem or pub_key_pem == "FAKE_KEY":
                print(f"[{self.rsu_id}] ❌ No valid public key")
                return False

            public_key = serialization.load_pem_public_key(pub_key_pem.encode())
            payload_bytes = json.dumps(
                message["payload"], sort_keys=True
            ).encode()
            signature = bytes.fromhex(message["signature"])

            public_key.verify(
                signature,
                payload_bytes,
                padding.PSS(
                    mgf=padding.MGF1(hashes.SHA256()),
                    salt_length=padding.PSS.MAX_LENGTH,
                ),
                hashes.SHA256(),
            )
            return True
        except Exception as e:
            print(f"[{self.rsu_id}] ❌ Signature verification failed: {e}")
            return False

    def check_nonce(self, nonce: str) -> bool:
        """Check if this nonce has been seen before (replay detection)."""
        self._clean_expired_nonces()
        if nonce in self.nonce_cache:
            print(f"[{self.rsu_id}] ❌ Replay detected! Nonce already seen: {nonce[:8]}...")
            return False
        self.nonce_cache[nonce] = time.time()
        return True

    def process_message(self, message: dict) -> dict:
        """
        Process an incoming V2X message:
          1. Verify signature
          2. Check nonce freshness
          3. Return result with verification status
        """
        self.stats["received"] += 1
        vehicle_id = message.get("payload", {}).get("vehicleId", "UNKNOWN")

        # Signature check
        sig_valid = self.verify_signature(message)
        if not sig_valid:
            self.stats["rejected"] += 1
            print(f"[{self.rsu_id}] 🚫 Rejected message from {vehicle_id} — invalid signature")
            return {"status": "rejected", "reason": "invalid_signature", "vehicleId": vehicle_id}

        # Nonce check
        nonce = message["payload"].get("nonce", "")
        nonce_valid = self.check_nonce(nonce)
        if not nonce_valid:
            self.stats["rejected"] += 1
            print(f"[{self.rsu_id}] 🚫 Rejected message from {vehicle_id} — replay detected")
            return {"status": "rejected", "reason": "replay_detected", "vehicleId": vehicle_id}

        self.stats["verified"] += 1
        print(f"[{self.rsu_id}] ✅ Verified message from {vehicle_id}")
        return {"status": "verified", "payload": message["payload"], "vehicleId": vehicle_id}

    def get_stats(self) -> dict:
        return {**self.stats, "rsu_id": self.rsu_id}


if __name__ == "__main__":
    from vehicle import Vehicle

    rsu = RoadsideUnit("RSU_MAIN")
    v = Vehicle("CAR_001")
    msg = v.create_message(60, "13.0827,80.2707")

    result = rsu.process_message(msg)
    print(f"Result: {result['status']}")
    print(f"RSU stats: {rsu.get_stats()}")
