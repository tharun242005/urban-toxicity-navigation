import requests
from shared.config import get_settings
settings = get_settings()
headers = {"X-API-Key": settings.openaq_api_key}

sensor_id = 13852
url = f"https://api.openaq.org/v3/sensors/{sensor_id}/measurements"
params = {
    "date_from": "2023-01-01T00:00:00Z",
    "date_to": "2023-12-31T23:59:59Z",
    "limit": 5
}
res = requests.get(url, headers=headers, params=params)
if res.status_code == 200:
    data = res.json()
    for r in data.get("results", []):
        print(f"Value: {r.get('value')} at {r['period']['datetimeFrom']['utc']}")
