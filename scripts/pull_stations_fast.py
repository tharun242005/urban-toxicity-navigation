"""
scripts/pull_stations_fast.py

Optimized concurrent historical pollution readings puller from OpenAQ.
Preserves exact data semantics of pull_stations.py while improving
download speed via limited concurrency and exponential backoff.
"""

from __future__ import annotations

import argparse
import json
import random
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from pathlib import Path

import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq
import requests
from rich.console import Console

from shared.config import get_settings

console = Console()
settings = get_settings()
API_KEY = settings.openaq_api_key
BASE_URL = "https://api.openaq.org/v3"
BBOX = "77.461,12.834,77.781,13.144"

FULL_YEARS = [2022, 2023, 2024, 2025]
PARTIAL_YEAR = 2026
PARTIAL_END = "2026-03-28"
OUT_DIR = Path("data/raw/stations")
CHECKPOINT = Path("data/raw/.checkpoint_stations.json")
META_PATH = OUT_DIR / "meta.parquet"
PAGE_LIMIT = 1000

HEADERS = {"X-API-Key": API_KEY}
TIMEOUT = (10, 45)

# Thread-safe checkpointing
checkpoint_lock = threading.RLock()

# Concurrency control
concurrency_lock = threading.Lock()
severe_failures = 0
MAX_FAILURES_BEFORE_SERIAL = 10

def log(msg: str) -> None:
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}", flush=True)

def log_milestone(msg: str) -> None:
    print(f"\n{'=' * 55}\n  *  {msg}\n{'=' * 55}\n", flush=True)

def load_checkpoint() -> dict:
    if CHECKPOINT.exists():
        data = json.loads(CHECKPOINT.read_text())
        data.setdefault("completed_stations", [])
        return data
    return {"completed": [], "failed": [], "stations": [], "completed_stations": []}

def save_checkpoint(state: dict) -> None:
    with checkpoint_lock:
        CHECKPOINT.parent.mkdir(parents=True, exist_ok=True)
        CHECKPOINT.write_text(json.dumps(state, indent=2))

def fetch_with_backoff(url: str, params: dict, label: str) -> dict | None:
    global severe_failures
    backoffs = [5, 10, 20, 40, 80]
    
    for attempt, base_delay in enumerate(backoffs, 1):
        if severe_failures > MAX_FAILURES_BEFORE_SERIAL:
            # If in degraded state, serialize execution via the lock
            with concurrency_lock:
                res = _do_fetch(url, params, label, attempt, base_delay, backoffs)
        else:
            res = _do_fetch(url, params, label, attempt, base_delay, backoffs)
            
        if res == "RETRY":
            continue
        return res
            
    log(f"  ✗ Max retries exceeded on {label} — giving up")
    return None

def _do_fetch(url, params, label, attempt, base_delay, backoffs):
    global severe_failures
    try:
        resp = requests.get(url, headers=HEADERS, params=params, timeout=TIMEOUT)
        if resp.status_code == 200:
            if severe_failures > 0:
                severe_failures = max(0, severe_failures - 1)
            return resp.json()
            
        elif resp.status_code == 429:
            retry_after = resp.headers.get("Retry-After")
            wait_time = int(retry_after) if retry_after and retry_after.isdigit() else base_delay
            wait_time += random.uniform(0, 2)
            log(f"  ⚠ 429 Rate limit on {label} — waiting {wait_time:.1f}s (Attempt {attempt}/{len(backoffs)})")
            severe_failures += 1
            time.sleep(wait_time)
            return "RETRY"
            
        elif resp.status_code in (408, 500, 502, 503, 504):
            wait_time = base_delay + random.uniform(0, 2)
            log(f"  ⚠ HTTP {resp.status_code} on {label} — waiting {wait_time:.1f}s (Attempt {attempt}/{len(backoffs)})")
            severe_failures += 1
            time.sleep(wait_time)
            return "RETRY"
            
        else:
            log(f"  ✗ HTTP {resp.status_code} on {label} — moving on")
            return None
            
    except requests.RequestException as e:
        wait_time = base_delay + random.uniform(0, 2)
        log(f"  ⚠ Request error ({type(e).__name__}) on {label} — waiting {wait_time:.1f}s (Attempt {attempt}/{len(backoffs)})")
        severe_failures += 1
        time.sleep(wait_time)
        return "RETRY"

def discover_stations() -> list[dict]:
    log("Discovering Bangalore CPCB stations within bbox...")
    params = {"bbox": BBOX, "limit": 100}
    data = fetch_with_backoff(f"{BASE_URL}/locations", params, "station discovery")
    if not data:
        raise RuntimeError("Failed to discover stations")

    results = data.get("results", [])
    seen_coords: set[tuple[float, float]] = set()
    stations: list[dict] = []

    for row in results:
        coords = row.get("coordinates", {})
        lat = coords.get("latitude")
        lon = coords.get("longitude")
        coord_key = (round(lat, 4), round(lon, 4)) if lat is not None and lon is not None else None

        if coord_key and coord_key in seen_coords:
            continue
        if coord_key:
            seen_coords.add(coord_key)

        sensor_map = {
            sensor["parameter"]["name"]: sensor["id"]
            for sensor in row.get("sensors", [])
            if sensor["parameter"]["name"] in ["no2", "so2", "pm25", "pm10", "co"]
        }
        if not sensor_map:
            continue

        stations.append({
            "id": row["id"],
            "name": row["name"],
            "lat": lat,
            "lon": lon,
            "sensors": sensor_map,
        })

    log(f"\n  Found {len(stations)} unique usable stations")
    return stations

def save_station_meta(stations: list[dict]) -> None:
    df = pd.DataFrame(stations)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    pq.write_table(pa.Table.from_pandas(df), META_PATH, compression="snappy")
    log(f"  + Station metadata saved -> {META_PATH}")

def fetch_station_year(station: dict, year: int, start: str, end: str) -> pd.DataFrame | None:
    all_rows = []
    target_params = ["no2", "so2", "pm25", "pm10", "co"]
    sensors = station.get("sensors", {})

    for param in target_params:
        sensor_id = sensors.get(param)
        if not sensor_id:
            continue

        page = 1
        while True:
            params = {
                "datetime_from": f"{start}T00:00:00Z",
                "datetime_to":   f"{end}T23:59:59Z",
                "limit":     PAGE_LIMIT,
                "page":      page,
            }
            url = f"{BASE_URL}/sensors/{sensor_id}/measurements"
            label = f"{station['name']} {param} {year} page {page}"
            log(f"    Fetching {param} page {page} ...")
            data = fetch_with_backoff(url, params, label)
            log(f"    Fetched {param} page {page} data")

            if not data:
                break
            
            results = data.get("results", [])
            log(f"    {param} page {page} returned {len(results)} results")
            if not results:
                break
            
            for r in results:
                all_rows.append({
                    "time":         r["period"]["datetimeFrom"]["local"],
                    "parameter":    param,
                    "value":        r.get("value"),
                    "unit":         r["parameter"]["units"],
                    "station_id":   station["id"],
                    "station_name": station["name"],
                })

            if len(results) < PAGE_LIMIT:
                break
            
            page += 1

    if not all_rows:
        log("    No rows found for station year.")
        return None

    log("    Converting all_rows to DataFrame...")
    df = pd.DataFrame(all_rows)
    df["time"] = pd.to_datetime(df["time"], utc=True).dt.tz_convert("Asia/Kolkata")
    df = df.set_index("time")
    log("    DataFrame conversion done.")
    return df

def save_parquet(df: pd.DataFrame, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pq.write_table(pa.Table.from_pandas(df), path, compression="snappy")
    size_kb = path.stat().st_size / 1024
    log(f"  + Saved -> {path} | {len(df):,} rows | {size_kb:.1f} KB")

def main(resume: bool = False, single_year: int | None = None, test_station: bool = False) -> None:
    if not API_KEY:
        raise ValueError("OPENAQ_API_KEY is required in .env")

    log_milestone("Optimized OpenAQ Station Historical Pull")
    checkpoint = load_checkpoint() if resume else {"completed": [], "failed": [], "stations": [], "completed_stations": []}

    if resume and checkpoint.get("stations"):
        stations = checkpoint["stations"]
        log(f"Using {len(stations)} stations from checkpoint")
    else:
        stations = discover_stations()
        checkpoint["stations"] = stations
        save_checkpoint(checkpoint)
        save_station_meta(stations)

    if single_year:
        if single_year == PARTIAL_YEAR:
            years = [(single_year, f"{single_year}-01-01", PARTIAL_END, f"{single_year}_partial")]
        else:
            years = [(single_year, f"{single_year}-01-01", f"{single_year}-12-31", str(single_year))]
    else:
        years = [(y, f"{y}-01-01", f"{y}-12-31", str(y)) for y in FULL_YEARS]
        years.append((PARTIAL_YEAR, f"{PARTIAL_YEAR}-01-01", PARTIAL_END, f"{PARTIAL_YEAR}_partial"))

    for year, start, end, label in years:
        year_key = f"stations_{year}"
        if resume and year_key in checkpoint.get("completed", []):
            continue

        log(f"\nProcessing Year {year}...")
        
        stations_to_process = stations
        if test_station:
            for s in stations:
                if f"{year}_{s['id']}" not in checkpoint.get("completed_stations", []):
                    stations_to_process = [s]
                    break
            if not stations_to_process:
                log("No incomplete stations found for test_station=True.")
                return

        year_frames = []
        chunk_dir = OUT_DIR / "chunks"
        chunk_dir.mkdir(parents=True, exist_ok=True)
        
        def process_and_save(station):
            station_key = f"{year}_{station['id']}"
            chunk_path = chunk_dir / f"{station_key}.parquet"
            
            with checkpoint_lock:
                state = load_checkpoint()
                if station_key in state.get("completed_stations", []) and chunk_path.exists():
                    log(f"  ↷ {station['name']} {year} already pulled — skipping")
                    return
            
            log(f"  ↓ Starting {station['name']} {year}...")
            df = fetch_station_year(station, year, start, end)
            log(f"  Returned from fetch_station_year for {station['name']} {year} (is None? {df is None})")
            
            if df is not None:
                log(f"  Writing {chunk_path}...")
                pq.write_table(pa.Table.from_pandas(df), chunk_path, compression="snappy")
                log(f"  Wrote {chunk_path}")
                
            with checkpoint_lock:
                state = load_checkpoint()
                if station_key not in state["completed_stations"]:
                    state["completed_stations"].append(station_key)
                save_checkpoint(state)
            
            log(f"  ✓ Finished {station['name']} {year}")

        with ThreadPoolExecutor(max_workers=3) as executor:
            futures = [executor.submit(process_and_save, station) for station in stations_to_process]
            for future in as_completed(futures):
                try:
                    future.result()
                except Exception as e:
                    log(f"Error processing station: {e}")

        if not test_station:
            for s in stations:
                chunk_path = chunk_dir / f"{year}_{s['id']}.parquet"
                if chunk_path.exists():
                    year_frames.append(pd.read_parquet(chunk_path))
            
            if year_frames:
                combined = pd.concat(year_frames).sort_index()
                path = OUT_DIR / f"{label}.parquet"
                save_parquet(combined, path)
                
                with checkpoint_lock:
                    state = load_checkpoint()
                    if year_key not in state["completed"]:
                        state["completed"].append(year_key)
                    state["completed_stations"] = [
                        st for st in state["completed_stations"] if not st.startswith(str(year))
                    ]
                    for s in stations:
                        c_p = chunk_dir / f"{year}_{s['id']}.parquet"
                        if c_p.exists(): c_p.unlink()
                    if year_key in state.get("failed", []):
                        state["failed"].remove(year_key)
                    save_checkpoint(state)
            else:
                with checkpoint_lock:
                    state = load_checkpoint()
                    if year_key not in state.get("failed", []):
                        state["failed"].append(year_key)
                    save_checkpoint(state)
                log(f"  x No data for any station in {year}")

    log_milestone("Station Pull Complete")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--year", type=int)
    parser.add_argument("--test-station", action="store_true", help="Run only on a single incomplete station and exit")
    args = parser.parse_args()
    main(resume=args.resume, single_year=args.year, test_station=args.test_station)
