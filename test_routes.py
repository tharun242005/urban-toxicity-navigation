import time
import httpx

routes = {
    'ROUTE A': {'origin': [12.9716, 77.5946], 'destination': [12.9352, 77.6245]},
    'ROUTE B': {'origin': [13.0219, 77.5671], 'destination': [12.9352, 77.6245]},
    'ROUTE C': {'origin': [12.9698, 77.7499], 'destination': [12.9716, 77.5946]},
}

print('Waiting for server...')
for _ in range(30):
    try:
        httpx.get('http://127.0.0.1:8000/health')
        break
    except:
        time.sleep(1)

for name, coords in routes.items():
    print(f'\\n--- Testing {name} ---')
    payload = {
        'origin': coords['origin'],
        'destination': coords['destination'],
        'mode': 'cyclist',
        'route_model': 'stpignn'
    }
    try:
        response = httpx.post('http://127.0.0.1:8000/route', json=payload, timeout=60.0)
        print(f'HTTP Status: {response.status_code}')
        if response.status_code == 200:
            data = response.json()
            print(f"Candidates: {len(data.get('candidates', []))}")
            if data.get('route'):
                print(f"Route points: {len(data['route'])}")
    except Exception as e:
        print(f'Error: {e}')
