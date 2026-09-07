import pandas as pd
import requests
from shared.config import get_settings
import json

settings = get_settings()
headers = {"X-API-Key": settings.openaq_api_key}

df = pd.read_parquet("data/raw/stations/meta.parquet")
print(f"Total stations: {len(df)}")

for _, row in df.iterrows():
    print(f"\nChecking {row['name']} (ID {row['id']})")
    sensors = row['sensors']
    if hasattr(sensors, 'tolist'):
        sensors = dict(sensors.tolist())
    elif isinstance(sensors, str):
        sensors = json.loads(sensors)
    
    for param, sensor_id in sensors.items():
        url = f"https://api.openaq.org/v3/sensors/{sensor_id}/measurements"
        params = {
            "datetime_from": "2023-01-01T00:00:00Z",
            "datetime_to": "2023-12-31T23:59:59Z",
            "limit": 1
        }
        res = requests.get(url, headers=headers, params=params)
        if res.status_code == 200:
            data = res.json()
            if data.get("results"):
                first = data["results"][0]["period"]["datetimeFrom"]["utc"]
                print(f"  {param} (sensor {sensor_id}): found 2023 data starting {first}")
            else:
                pass # print(f"  {param} (sensor {sensor_id}): 0 results")
        else:
            print(f"  {param} (sensor {sensor_id}): HTTP {res.status_code}")
