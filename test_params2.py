import requests
from shared.config import get_settings
settings = get_settings()
headers = {"X-API-Key": settings.openaq_api_key}
sensor_id = 13852
url = f"https://api.openaq.org/v3/sensors/{sensor_id}/measurements"

params = {
    "datetime_from": "2017-02-18T00:00:00Z",
    "datetime_to": "2017-02-19T23:59:59Z",
    "limit": 1
}
res = requests.get(url, headers=headers, params=params)
if res.status_code == 200:
    data = res.json()
    if data.get("results"):
        print(f"datetime_from 2017: {data['results'][0]['period']['datetimeFrom']['utc']}")
    else:
        print(f"datetime_from 2017: 0 results")

params2 = {
    "date_from": "2017-02-18T00:00:00Z",
    "date_to": "2017-02-19T23:59:59Z",
    "limit": 1
}
res = requests.get(url, headers=headers, params=params2)
if res.status_code == 200:
    data = res.json()
    if data.get("results"):
        print(f"date_from 2017: {data['results'][0]['period']['datetimeFrom']['utc']}")
    else:
        print(f"date_from 2017: 0 results")
