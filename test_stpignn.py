import requests
import json

payload = {
  "origin": [12.9716, 77.5946],
  "destination": [12.9352, 77.6245],
  "mode": "cyclist",
  "route_model": "stpignn"
}

try:
    resp = requests.post("http://localhost:8000/route", json=payload, timeout=120)
    print(f"Status: {resp.status_code}")
    print("Response:", resp.text[:500])
except Exception as e:
    print(f"Request failed: {e}")
