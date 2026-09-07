import torch
from pathlib import Path
import networkx as nx

def inspect_checkpoint(ckpt_path):
    print(f"=== {ckpt_path} ===")
    if not Path(ckpt_path).exists():
        print("File not found")
        return
    try:
        ckpt = torch.load(ckpt_path, map_location='cpu', weights_only=False)
        if isinstance(ckpt, dict):
            print(f"Keys: {list(ckpt.keys())}")
            if 'model_state_dict' in ckpt:
                print("Contains model_state_dict")
                # Look for sizes in the state dict
                sizes = {}
                for k, v in ckpt['model_state_dict'].items():
                    if 'weight' in k or 'bias' in k:
                        sizes[k] = v.shape
                print(f"Sample tensor shapes:")
                for k in list(sizes.keys())[:5]:
                    print(f"  {k}: {sizes[k]}")
                for k in list(sizes.keys())[-5:]:
                    print(f"  {k}: {sizes[k]}")
            if 'hyper_parameters' in ckpt:
                print(f"Hyperparameters: {ckpt['hyper_parameters']}")
            if 'config' in ckpt:
                print(f"Config: {ckpt['config']}")
        else:
            print(f"Loaded type: {type(ckpt)}")
    except Exception as e:
        print(f"Error inspecting checkpoint: {e}")

def inspect_graph_pt(pt_path):
    print(f"=== {pt_path} ===")
    if not Path(pt_path).exists():
        print("File not found")
        return
    try:
        data = torch.load(pt_path, map_location='cpu', weights_only=False)
        if isinstance(data, dict):
            print(f"Type: dict")
            print(f"Keys: {list(data.keys())}")
            if 'num_nodes' in data:
                print(f"Num nodes: {data['num_nodes']}")
            if 'x' in data:
                print(f"x shape: {data['x'].shape}")
            if 'edge_index' in data:
                print(f"edge_index shape: {data['edge_index'].shape}")
            if 'edge_attr' in data:
                print(f"edge_attr shape: {data['edge_attr'].shape}")
            if 'node_feature_schema' in data:
                print(f"node_feature_schema: {data['node_feature_schema']}")
            if 'edge_attr_schema' in data:
                print(f"edge_attr_schema: {data['edge_attr_schema']}")
        else:
            print(f"Type: {type(data)}")
            if hasattr(data, 'num_nodes'):
                print(f"Num nodes: {data.num_nodes}")
            if hasattr(data, 'x') and data.x is not None:
                print(f"x shape: {data.x.shape}")
            if hasattr(data, 'edge_index') and data.edge_index is not None:
                print(f"edge_index shape: {data.edge_index.shape}")
            if hasattr(data, 'edge_attr') and data.edge_attr is not None:
                print(f"edge_attr shape: {data.edge_attr.shape}")
            if hasattr(data, 'node_feature_schema'):
                print(f"node_feature_schema: {data.node_feature_schema}")
            if hasattr(data, 'edge_attr_schema'):
                print(f"edge_attr_schema: {data.edge_attr_schema}")
            if hasattr(data, 'train_mask') and data.train_mask is not None:
                print(f"train_mask shape: {data.train_mask.shape}, sum: {data.train_mask.sum().item()}")
    except Exception as e:
        print(f"Error inspecting graph.pt: {e}")

def inspect_graphml(graphml_path):
    print(f"=== {graphml_path} ===")
    if not Path(graphml_path).exists():
        print("File not found")
        return
    try:
        G = nx.read_graphml(graphml_path)
        print(f"Type: {type(G)}")
        print(f"Num nodes: {G.number_of_nodes()}")
        print(f"Num edges: {G.number_of_edges()}")
        sample_node = list(G.nodes(data=True))[0]
        print(f"Sample node: {sample_node}")
        sample_edge = list(G.edges(data=True))[0]
        print(f"Sample edge: {sample_edge}")
    except Exception as e:
        print(f"Error inspecting graphml: {e}")

if __name__ == "__main__":
    inspect_checkpoint("citywide_stpignn_best.pt")
    inspect_graph_pt("data/processed/graph/topology_graph.pt")
    inspect_graph_pt("data/processed/graph/topology_graph_pyg_inference.pt")
    inspect_graphml("data/graphs/bangalore_utm.graphml")
