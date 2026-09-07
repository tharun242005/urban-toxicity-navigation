import json, requests, time

t0 = time.perf_counter()
resp = requests.post("http://127.0.0.1:8000/route", json={
    "origin": [12.9716, 77.5946],
    "destination": [12.9352, 77.6245],
    "mode": "cyclist",
    "route_model": "stpignn"
})
t1 = time.perf_counter()

print(f"HTTP {resp.status_code} in {t1-t0:.2f}s")
if resp.status_code == 200:
    data = resp.json()
    for c in data.get("candidates", []):
        route_pts = c["route"]
        tox = c.get("edge_toxicities", [])
        print(f"\n  Candidate {c['id']}:")
        print(f"    route points:      {len(route_pts)}")
        print(f"    edge_toxicities:   {len(tox)}")
        print(f"    len match (N-1):   {len(tox) == len(route_pts) - 1}")
        if tox:
            print(f"    min toxicity:      {min(tox):.6f}")
            print(f"    max toxicity:      {max(tox):.6f}")
            distinct = len(set(round(v, 4) for v in tox))
            print(f"    distinct values:   {distinct}")
        print(f"    recommended:       {c['recommended']}")
        print(f"    dose_ug:           {c['dose_ug']}")
else:
    print(resp.text[:500])
