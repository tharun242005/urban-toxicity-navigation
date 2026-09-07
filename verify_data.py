import pandas as pd
import torch
import os
import hashlib

print('### DATA')
for year in [2022, 2023]:
    path = f'data/raw/stations/{year}.parquet'
    if os.path.exists(path):
        df = pd.read_parquet(path)
        print(f'{year}: {len(df)} rows. Min: {df["datetime_utc"].min()}, Max: {df["datetime_utc"].max()}')
    else:
        print(f'{year}: missing')

print('\nFinal processed artifacts:')
for name, p in [('station_to_topology_node_map', 'data/processed/graph/station_to_topology_node_map.parquet'), 
                ('topology_nodeid_to_index_map', 'data/processed/graph/topology_nodeid_to_index_map.parquet'),
                ('model_input_node_hourly_features', 'data/processed/model_input/model_input_node_hourly_features.parquet')]:
    if os.path.exists(p):
        df = pd.read_parquet(p)
        print(f'  {name}: {len(df)} rows, size: {os.path.getsize(p)} bytes')
    else:
        print(f'  {name}: missing')

for name, p in [('topology_graph', 'data/processed/graph/topology_graph.pt'),
                ('topology_graph_pyg_inference', 'data/processed/graph/topology_graph_pyg_inference.pt')]:
    if os.path.exists(p):
        t = torch.load(p, map_location='cpu', weights_only=False)
        print(f'  {name}: size: {os.path.getsize(p)} bytes')
        if hasattr(t, 'num_nodes'):
            print(f'    nodes: {t.num_nodes}, edges: {t.num_edges}')
    else:
        print(f'  {name}: missing')

print('\n### MODEL')
with open('citywide_stpignn_best.pt', 'rb') as f:
    print('Checkpoint hash:', hashlib.sha256(f.read()).hexdigest().upper())
