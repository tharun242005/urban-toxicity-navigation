import requests
import time

url = "http://127.0.0.1:8000/route"
payload = {
    "origin": [12.9716, 77.5946],
    "destination": [12.9352, 77.6245],
    "mode": "cyclist",
    "route_model": "stpignn"
}

print(f"Sending POST to {url}...")
start_time = time.perf_counter()
try:
    response = requests.post(url, json=payload, timeout=30)
    end_time = time.perf_counter()
    print(f"HTTP Status: {response.status_code}")
    print(f"Total time: {end_time - start_time:.4f} seconds")
    if response.status_code == 200:
        data = response.json()
        print("Success! Candidates:", len(data.get("candidates", [])))
    else:
        print(f"Error: {response.text}")
except Exception as e:
    end_time = time.perf_counter()
    print(f"Failed after {end_time - start_time:.4f} seconds: {e}")
