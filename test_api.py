import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    print("==================================================")
    print("1. HEALTH")
    print("==================================================")
    try:
        resp = requests.get(f"{BASE_URL}/health", timeout=60)
        print(f"Status: {resp.status_code}")
        print(f"Response: {resp.text}")
    except Exception as e:
        print(f"Error: {e}")

def test_plume():
    print("\n==================================================")
    print("2. PLUME")
    print("==================================================")
    try:
        resp = requests.get(f"{BASE_URL}/plume", timeout=60)
        print(f"Status: {resp.status_code}")
        if resp.status_code == 200:
            data = resp.json()
            print("Response structure: JSON Dictionary" if isinstance(data, dict) else type(data))
            if isinstance(data, dict):
                edges = data.get("edges", [])
                print(f"Number of edges: {len(edges)}")
                print(f"Wake present: {'wake' in data}")
                print(f"Timestamp: {data.get('timestamp')}")
        else:
            print(f"Response: {resp.text}")
    except Exception as e:
        print(f"Error: {e}")

def test_route(name, payload):
    print(f"\n==================================================")
    print(name)
    print("==================================================")
    try:
        resp = requests.post(f"{BASE_URL}/route", json=payload, timeout=60)
        print(f"Status: {resp.status_code}")
        try:
            data = resp.json()
            if resp.status_code == 200:
                print("Response structure: JSON Dictionary" if isinstance(data, dict) else type(data))
                if isinstance(data, dict):
                    print(f"Route geometry returned: {'route' in data and data['route'] is not None}")
                    print(f"Candidates returned: {'candidates' in data and len(data['candidates']) > 0}")
                    
                    if "route" in data and data["route"]:
                        route = data["route"]
                        print(f"dose field: {'dose' in route}")
                        print(f"distance field: {'distance' in route}")
                        print(f"travel-time field: {'duration' in route}")
                    print(f"stake_hash returned: {'stake_hash' in data and data['stake_hash'] is not None}")
            else:
                print(f"Exception/Detail: {json.dumps(data, indent=2)}")
        except Exception:
            print(f"Raw Response: {resp.text}")
    except Exception as e:
        print(f"Error: {e}")

def test_debug_scaler():
    print("\n==================================================")
    print("7. DEBUG SCALER")
    print("==================================================")
    try:
        resp = requests.get(f"{BASE_URL}/_debug_scaler", timeout=60)
        print(f"Status: {resp.status_code}")
        if resp.status_code == 200:
            data = resp.json()
            print(f"Scaler cache populated: {len(data.get('keys', [])) > 0}")
        else:
            print(f"Response: {resp.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(line_buffering=True)
    test_health()
    test_plume()
    
    # 3. ST-PIGNN
    test_route("3. ST-PIGNN ROUTE", {
        "origin": [12.9716, 77.5946],
        "destination": [12.9352, 77.6245],
        "mode": "cyclist",
        "route_model": "stpignn"
    })
    
    # 4. PERSISTENCE
    test_route("4. PERSISTENCE ROUTE", {
        "origin": [12.9716, 77.5946],
        "destination": [12.9352, 77.6245],
        "mode": "cyclist",
        "route_model": "persistence"
    })
    
    # 5. STREAM
    test_route("5. STREAM ROUTE", {
        "origin": [12.9716, 77.5946],
        "destination": [12.9352, 77.6245],
        "mode": "cyclist",
        "route_model": "stream"
    })
    
    # 6. DEFAULT
    test_route("6. DEFAULT ROUTE", {
        "origin": [12.9716, 77.5946],
        "destination": [12.9352, 77.6245],
        "mode": "cyclist"
    })
    
    test_debug_scaler()
