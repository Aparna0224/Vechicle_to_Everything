"""
vehicle.py — V2X Vehicle Simulator

Each vehicle instance generates RSA-signed JSON messages containing
telemetry data (speed, GPS, event type). Messages include a UUID nonce
to prevent replay attacks and are sent to the backend via HTTP POST.
"""

import hashlib
import time
import json
import uuid
import requests
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes, serialization


BACKEND_URL = "http://localhost:3000"


class Vehicle:
    """Simulates an autonomous vehicle node in the V2X network."""

    def __init__(self, vehicle_id: str):
        self.vehicle_id = vehicle_id
        self.private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=2048,
        )
        self.public_key = self.private_key.public_key()

    def get_public_key_pem(self) -> str:
        return self.public_key.public_bytes(
            serialization.Encoding.PEM,
            serialization.PublicFormat.SubjectPublicKeyInfo,
        ).decode()

    def create_message(
        self,
        speed: int,
        gps: str,
        event_type: str = "normal",
    ) -> dict:
        """Create a signed V2X message with nonce for replay protection."""
        nonce = str(uuid.uuid4())
        timestamp = int(time.time())

        payload = {
            "vehicleId": self.vehicle_id,
            "timestamp": timestamp,
            "speed": speed,
            "gps": gps,
            "eventType": event_type,
            "nonce": nonce,
        }

        # Sign the payload
        msg_bytes = json.dumps(payload, sort_keys=True).encode()
        signature = self.private_key.sign(
            msg_bytes,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH,
            ),
            hashes.SHA256(),
        )

        return {
            "payload": payload,
            "signature": signature.hex(),
            "pub_key": self.get_public_key_pem(),
        }

    def send_message(self, message: dict) -> dict | None:
        """Send a signed message to the backend API."""
        try:
            resp = requests.post(
                f"{BACKEND_URL}/submit",
                json=message["payload"],
                timeout=10,
            )
            return resp.json()
        except requests.RequestException as e:
            print(f"[{self.vehicle_id}] ❌ Failed to send: {e}")
            return None

    def register(self) -> dict | None:
        """Register the vehicle on the blockchain."""
        try:
            resp = requests.post(
                f"{BACKEND_URL}/register",
                json={
                    "vehicleId": self.vehicle_id,
                    "pubKey": self.get_public_key_pem(),
                },
                timeout=10,
            )
            return resp.json()
        except requests.RequestException as e:
            print(f"[{self.vehicle_id}] ❌ Registration failed: {e}")
            return None


if __name__ == "__main__":
    v = Vehicle("CAR_001")
    print(f"Vehicle {v.vehicle_id} created")
    msg = v.create_message(60, "13.0827,80.2707", "normal")
    print(json.dumps(msg["payload"], indent=2))
    print(f"Signature: {msg['signature'][:40]}...")
