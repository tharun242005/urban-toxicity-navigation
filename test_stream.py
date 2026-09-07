import requests
import json

payload = {
  "origin": [12.9716, 77.5946],
  "destination": [12.9352, 77.6245],
  "mode": "cyclist",
  "route_model": "stream"
}

resp = requests.post("http://localhost:8000/route", json=payload, timeout=120)
print(f"Status: {resp.status_code}")
if resp.status_code == 200:
    data = resp.json()
    print("Candidates:", len(data.get("candidates", [])))
    print("Route Geometry Present:", "route" in data)
else:
    print("Error:", resp.text)
