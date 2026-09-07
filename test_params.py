import requests
from shared.config import get_settings
settings = get_settings()
headers = {"X-API-Key": settings.openaq_api_key}
sensor_id = 13852
url = f"https://api.openaq.org/v3/sensors/{sensor_id}/measurements"

param_variations = [
    {"date_from": "2023-01-01T00:00:00Z", "date_to": "2023-12-31T23:59:59Z"},
    {"datetime_from": "2023-01-01T00:00:00Z", "datetime_to": "2023-12-31T23:59:59Z"},
    {"from": "2023-01-01T00:00:00Z", "to": "2023-12-31T23:59:59Z"},
    {"dateFrom": "2023-01-01T00:00:00Z", "dateTo": "2023-12-31T23:59:59Z"},
    {"start_date": "2023-01-01T00:00:00Z", "end_date": "2023-12-31T23:59:59Z"},
]

for p in param_variations:
    params = p.copy()
    params["limit"] = 1
    res = requests.get(url, headers=headers, params=params)
    if res.status_code == 200:
        data = res.json()
        if data.get("results"):
            print(f"Params {list(p.keys())}: {data['results'][0]['period']['datetimeFrom']['utc']}")
        else:
            print(f"Params {list(p.keys())}: 0 results")
    else:
        print(f"Params {list(p.keys())}: HTTP {res.status_code}")
