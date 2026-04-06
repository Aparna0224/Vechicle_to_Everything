"""
run_simulation.py — V2X Network Orchestrator

Spawns multiple vehicles and one attacker, routes all messages through
a Roadside Unit (RSU), then forwards to the backend for on-chain logging.
Prints a real-time console dashboard of activity.
"""

import time
import random
import threading
import requests
from vehicle import Vehicle
from attacker import Attacker
from rsu import RoadsideUnit

BACKEND_URL = "http://localhost:3000"

# Chennai / Bangalore area GPS coordinates for simulation
GPS_COORDS = [
    "13.0827,80.2707",   # Chennai
    "13.0674,80.2376",   # T. Nagar
    "13.0475,80.2090",   # Guindy
    "12.9716,77.5946",   # Bangalore
    "13.0358,77.5970",   # Yelahanka
    "12.9352,77.6245",   # Koramangala
    "13.0012,80.2565",   # Adyar
    "12.8438,80.1541",   # Chengalpattu
]

EVENT_TYPES = ["normal", "lane_change", "emergency_brake", "speed_alert", "pedestrian_detected"]


def jitter_gps(gps: str) -> str:
    """Add small random jitter to GPS coordinates to simulate movement."""
    lat, lon = map(float, gps.split(","))
    lat += random.uniform(-0.005, 0.005)
    lon += random.uniform(-0.005, 0.005)
    return f"{lat:.4f},{lon:.4f}"


def register_vehicles(vehicles: list[Vehicle]):
    """Register all vehicles on-chain."""
    print("\n🔑 Registering vehicles on-chain...")
    for v in vehicles:
        result = v.register()
        if result:
            print(f"   ✅ {v.vehicle_id} registered")
        else:
            print(f"   ❌ {v.vehicle_id} registration failed")
    print()


def vehicle_loop(vehicle: Vehicle, rsu: RoadsideUnit, interval: float = 3.0):
    """Continuously broadcast messages from a vehicle."""
    base_gps = random.choice(GPS_COORDS)
    base_speed = random.randint(30, 100)

    while True:
        try:
            speed = base_speed + random.randint(-10, 10)
            gps = jitter_gps(base_gps)
            event = random.choices(
                EVENT_TYPES,
                weights=[70, 10, 5, 10, 5],
                k=1,
            )[0]

            msg = vehicle.create_message(speed, gps, event)

            # Route through RSU first
            rsu_result = rsu.process_message(msg)

            if rsu_result["status"] == "verified":
                # RSU passed — send to backend for on-chain logging
                result = vehicle.send_message(msg)
                if result:
                    status = "✅ VERIFIED" if result.get("verified") else "❌ TAMPERED"
                    print(
                        f"[{vehicle.vehicle_id}] {status} | "
                        f"speed={speed} | event={event} | "
                        f"tx={result.get('txHash', 'N/A')[:16]}..."
                    )
        except Exception as e:
            print(f"[{vehicle.vehicle_id}] Error: {e}")

        time.sleep(interval + random.uniform(-0.5, 0.5))


def attacker_loop(attacker: Attacker, victim_vehicles: list[Vehicle], rsu: RoadsideUnit):
    """Periodically launch attacks against the network."""
    time.sleep(5)  # Let legitimate traffic build up first

    attack_sequence = [
        ("forge", None),
        ("replay", None),
        ("mitm", None),
    ]

    while True:
        for attack_type, _ in attack_sequence:
            try:
                victim = random.choice(victim_vehicles)

                if attack_type == "forge":
                    payload = attacker.forge_message(victim.vehicle_id)
                    result = attacker.send_attack(payload)

                elif attack_type == "replay":
                    # Capture a legitimate message first
                    msg = victim.create_message(60, "13.0827,80.2707", "normal")
                    # Send the legitimate one
                    victim.send_message(msg)
                    time.sleep(1)
                    # Replay it
                    replayed = attacker.replay_attack(msg["payload"])
                    result = attacker.send_attack(replayed)

                elif attack_type == "mitm":
                    msg = victim.create_message(80, "13.0674,80.2376", "lane_change")
                    # Intercept and modify
                    tampered = attacker.mitm_attack(msg["payload"])
                    result = attacker.send_attack(tampered)

                print(f"{'─' * 60}")

            except Exception as e:
                print(f"[{attacker.attacker_id}] Attack error: {e}")

            time.sleep(random.uniform(8, 15))


def main():
    print("=" * 60)
    print("  🚗  Blockchain V2X Security Simulation  🔒")
    print("=" * 60)

    # Check backend health
    try:
        resp = requests.get(f"{BACKEND_URL}/stats", timeout=5)
        print(f"✅ Backend connected: {resp.json()}")
    except Exception:
        print("❌ Backend not reachable at localhost:3000")
        print("   Start it with: node backend/app.js")
        return

    # Create vehicles
    vehicles = [Vehicle(f"CAR_{str(i).zfill(3)}") for i in range(1, 6)]
    rsu = RoadsideUnit("RSU_MAIN")
    attacker = Attacker("ATTACKER_X")

    # Register vehicles
    register_vehicles(vehicles)

    print("🚦 Starting simulation — vehicles broadcasting every ~3 seconds")
    print("🕵️  Attacker will begin attacks after 5 seconds")
    print("─" * 60)

    # Start vehicle threads
    threads = []
    for v in vehicles:
        t = threading.Thread(target=vehicle_loop, args=(v, rsu), daemon=True)
        t.start()
        threads.append(t)

    # Start attacker thread
    attacker_thread = threading.Thread(
        target=attacker_loop, args=(attacker, vehicles, rsu), daemon=True
    )
    attacker_thread.start()

    # Keep main thread alive
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Simulation stopped.")
        print(f"📊 RSU Stats: {rsu.get_stats()}")


if __name__ == "__main__":
    main()
