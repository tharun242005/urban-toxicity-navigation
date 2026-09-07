import torch
import pandas as pd
from pathlib import Path
import networkx as nx
import numpy as np

def deep_inspect_checkpoint(ckpt_path):
    print(f"=== {ckpt_path} ===")
    if not Path(ckpt_path).exists():
        print("Not found")
        return
    ckpt = torch.load(ckpt_path, map_location='cpu', weights_only=False)
    if isinstance(ckpt, dict):
        print(f"Keys: {list(ckpt.keys())}")
        if 'hyper_parameters' in ckpt:
            print(f"hyper_parameters: {ckpt['hyper_parameters']}")
        if 'config' in ckpt:
            print(f"config: {ckpt['config']}")
        if 'epoch' in ckpt:
            print(f"epoch: {ckpt['epoch']}")
        if 'step' in ckpt:
            print(f"step: {ckpt['step']}")
        if 'note' in ckpt:
            print(f"note: {ckpt['note']}")
        if 'timestamp' in ckpt:
            print(f"timestamp: {ckpt['timestamp']}")
        
        if 'scaler_state_dict' in ckpt:
            print(f"scaler_state_dict keys: {list(ckpt['scaler_state_dict'].keys())}")
            for k, v in ckpt['scaler_state_dict'].items():
                if isinstance(v, torch.Tensor):
                    print(f"  {k} shape: {v.shape}")
                else:
                    print(f"  {k}: {type(v)}")
        
        if 'model_state_dict' in ckpt or 'state_dict' in ckpt:
            sd = ckpt.get('model_state_dict', ckpt.get('state_dict'))
            print("State dict tensor shapes:")
            for k, v in sd.items():
                print(f"  {k}: {v.shape}")

def deep_inspect_graph(pt_path):
    print(f"=== {pt_path} ===")
    if not Path(pt_path).exists():
        print("Not found")
        return
    data = torch.load(pt_path, map_location='cpu', weights_only=False)
    
    if isinstance(data, dict):
        print(f"Type: dict, Keys: {list(data.keys())}")
        num_nodes = data.get('num_nodes', -1)
        x = data.get('x')
        edge_index = data.get('edge_index')
        edge_attr = data.get('edge_attr')
        node_schema = data.get('node_feature_schema', [])
        edge_schema = data.get('edge_attr_schema', [])
    else:
        print(f"Type: {type(data)}")
        num_nodes = getattr(data, 'num_nodes', -1)
        x = getattr(data, 'x', None)
        edge_index = getattr(data, 'edge_index', None)
        edge_attr = getattr(data, 'edge_attr', None)
        node_schema = getattr(data, 'node_feature_schema', [])
        edge_schema = getattr(data, 'edge_attr_schema', [])

    print(f"Num nodes: {num_nodes}")
    if x is not None:
        print(f"x shape: {x.shape}, dtype: {x.dtype}")
        print(f"x min: {x.min(dim=0)[0].tolist()[:5]}...")
        print(f"x max: {x.max(dim=0)[0].tolist()[:5]}...")
        if len(node_schema) > 0:
            print(f"node_schema: {node_schema}")
            # check for coordinates
            for i, col in enumerate(node_schema):
                if any(kw in col.lower() for kw in ['lat', 'lon', 'x', 'y', 'easting', 'northing']):
                    print(f"Potential coordinate '{col}' at index {i}: min={x[:, i].min().item()}, max={x[:, i].max().item()}")
                if 'id' in col.lower():
                    print(f"Potential ID '{col}' at index {i}: min={x[:, i].min().item()}, max={x[:, i].max().item()}")
        
    if edge_index is not None:
        print(f"edge_index shape: {edge_index.shape}, dtype: {edge_index.dtype}")
    if edge_attr is not None:
        print(f"edge_attr shape: {edge_attr.shape}, dtype: {edge_attr.dtype}")
        print(f"edge_schema: {edge_schema}")

def deep_inspect_graphml(graphml_path):
    print(f"=== {graphml_path} ===")
    if not Path(graphml_path).exists():
        return
    G = nx.read_graphml(graphml_path)
    print(f"Num nodes: {G.number_of_nodes()}")
    print(f"Num edges: {G.number_of_edges()}")
    
    # check first 5 node IDs
    nodes = list(G.nodes(data=True))
    print("Sample Nodes:")
    for n, d in nodes[:5]:
        print(f"  {n}: {d}")
        
if __name__ == "__main__":
    deep_inspect_checkpoint("citywide_stpignn_best.pt")
    deep_inspect_graph("data/processed/graph/topology_graph.pt")
    deep_inspect_graph("data/processed/graph/topology_graph_pyg_inference.pt")
    deep_inspect_graphml("data/graphs/bangalore_utm.graphml")
