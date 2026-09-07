import pandas as pd
import hashlib
from pathlib import Path
import requests
import json
from shared.config import get_settings

print("=== 1. OPENAQ API SEMANTICS ===")
settings = get_settings()
headers = {"X-API-Key": settings.openaq_api_key}
sensor_id = 13852
url = f"https://api.openaq.org/v3/sensors/{sensor_id}/measurements"

res_date = requests.get(url, headers=headers, params={"date_from": "2023-01-01T00:00:00Z", "date_to": "2023-12-31T23:59:59Z", "limit": 1})
date_from_first = res_date.json()['results'][0]['period']['datetimeFrom']['utc'] if res_date.status_code == 200 and res_date.json().get('results') else "None"

res_datetime = requests.get(url, headers=headers, params={"datetime_from": "2023-01-01T00:00:00Z", "datetime_to": "2023-12-31T23:59:59Z", "limit": 1})
datetime_from_first = res_datetime.json()['results'][0]['period']['datetimeFrom']['utc'] if res_datetime.status_code == 200 and res_datetime.json().get('results') else "None"

print(f"date_from (repository original) returns data starting at: {date_from_first}")
print(f"datetime_from (current OpenAQ contract) returns data starting at: {datetime_from_first}")

print("\n=== 6. VERIFY FINAL DATA ===")
try:
    station_2022 = pd.read_parquet("data/raw/stations/2022.parquet")
    print(f"Row count: {len(station_2022)}")
    print(f"Min timestamp: {station_2022.index.min()}")
    print(f"Max timestamp: {station_2022.index.max()}")
    print(f"Years present: {station_2022.index.year.unique().tolist()}")
    print(f"Parameters: {sorted(station_2022['parameter'].unique().tolist())}")
except Exception as e:
    print(f"Error reading 2022.parquet: {e}")

has_2023 = Path("data/raw/stations/2023.parquet").exists()
print(f"Genuine 2023 data file exists: {has_2023}")

print("\n=== 10. MODEL INTEGRITY ===")
try:
    with open("citywide_stpignn_best.pt", "rb") as f:
        hash_val = hashlib.sha256(f.read()).hexdigest().upper()
    print(f"SHA256: {hash_val}")
except Exception as e:
    print(f"Error hashing model: {e}")
