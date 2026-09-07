import pandas as pd
from pathlib import Path

print("=== STATION DATA ===")
try:
    station_df = pd.read_parquet("data/raw/stations/2022.parquet")
    print(f"Row count: {len(station_df):,}")
    print(f"Minimum timestamp: {station_df.index.min()}")
    print(f"Maximum timestamp: {station_df.index.max()}")
    print(f"Unique years: {station_df.index.year.unique().tolist()}")
    print(f"Latest date: {station_df.index.date.max()}")
except Exception as e:
    print(f"Error reading stations: {e}")

print("\n=== MODEL INPUT ===")
try:
    model_df = pd.read_parquet("data/processed/model_input/model_input_node_hourly_features.parquet")
    print(f"Minimum timestamp: {model_df['timestamp'].min()}")
    print(f"Maximum timestamp: {model_df['timestamp'].max()}")
    print(f"Unique dates: {len(pd.to_datetime(model_df['timestamp']).dt.date.unique())}")
    print(f"Unique nodes: {model_df['node_id'].nunique():,}")
except Exception as e:
    print(f"Error reading model input: {e}")
