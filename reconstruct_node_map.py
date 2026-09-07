import torch
import pandas as pd
import networkx as nx
import numpy as np
from pathlib import Path
from tqdm import tqdm
from scipy.spatial import KDTree

def reconstruct_node_map():
    print("Loading topology_graph.pt...")
    graph_pt = torch.load("data/processed/graph/topology_graph.pt", map_location='cpu', weights_only=False)
    x = graph_pt['x'].numpy() # 154902 x 17
    edge_index = graph_pt['edge_index'].numpy() # 2 x 424550
    edge_attr = graph_pt['edge_attr'].numpy() # 424550 x 16
    
    elevation = x[:, 16] # 154902
    
    # Calculate degree for each node in pt
    pt_out_degree = np.bincount(edge_index[0], minlength=154902)
    
    print("Loading bangalore_utm.graphml...")
    # It might take a few seconds
    G = nx.read_graphml("data/graphs/bangalore_utm.graphml")
    
    print(f"GraphML nodes: {G.number_of_nodes()}, pt nodes: {154902}")
    
    # Extract nodes from G
    osmids = []
    y_coords = []
    for node_id, data in G.nodes(data=True):
        osmids.append(int(node_id))
        y_coords.append(float(data.get('y', 0.0)))
        
    y_coords = np.array(y_coords)
    osmids = np.array(osmids)
    
    y_min = y_coords.min()
    y_max = y_coords.max()
    
    # Expected elevation for all GraphML nodes
    gml_elevation = 800.0 + 200.0 * ((y_coords - y_min) / (y_max - y_min))
    gml_elevation = np.clip(gml_elevation, 800.0, 1000.0)
    
    # Match using KDTree on elevation
    # Since 1D KDTree might have collisions, let's also use degree!
    
    # Let's get degree in GML
    # Note: pt graph made edges bidirectional and removed duplicates
    # So pt degree is degree in undirected version of GML
    G_undirected = G.to_undirected()
    gml_degree = np.array([G_undirected.degree(str(n)) for n in osmids])
    
    # But wait, edge filter dropped some edges!
    # Instead of full matching, let's just find the closest Y coordinate for each PT node.
    print("Matching by Y coordinate proxy (elevation)...")
    tree = KDTree(gml_elevation.reshape(-1, 1))
    
    # Query all pt nodes
    distances, indices = tree.query(elevation.reshape(-1, 1), k=5)
    
    # We will refine matches by checking outgoing edge lengths
    # Build edge length map for PT
    pt_lengths = [[] for _ in range(154902)]
    lengths = edge_attr[:, 0]
    for i in tqdm(range(edge_index.shape[1]), desc="PT edges"):
        u = edge_index[0, i]
        pt_lengths[u].append(lengths[i])
        
    for u in range(154902):
        pt_lengths[u] = sorted(pt_lengths[u])
        
    # Build edge length map for GML
    # pt graph has bidirectional edges, so out-edges in pt = incident edges in GML
    gml_lengths = [[] for _ in range(len(osmids))]
    osmid_to_idx = {str(osm): i for i, osm in enumerate(osmids)}
    
    for u, v, k, data in tqdm(G.edges(keys=True, data=True), desc="GML edges"):
        l = float(data.get('length', data.get('length_m', 1.0)))
        l = max(1.0, l)
        ui = osmid_to_idx[str(u)]
        vi = osmid_to_idx[str(v)]
        gml_lengths[ui].append(l)
        gml_lengths[vi].append(l) # bidirectional
        
    for i in range(len(osmids)):
        # Deduplicate and sort, because pt graph deduplicated edges
        gml_lengths[i] = sorted(list(set(gml_lengths[i])))
        
    for u in range(154902):
        pt_lengths[u] = sorted(list(set(pt_lengths[u])))
        
    mapped_osmids = np.zeros(154902, dtype=np.int64)
    unmatched = 0
    
    for i in tqdm(range(154902), desc="Matching"):
        best_match = -1
        best_dist = float('inf')
        
        # Check the top 5 candidates by elevation
        for cand_idx in indices[i]:
            # Compare edge lengths
            pt_L = np.array(pt_lengths[i])
            gml_L = np.array(gml_lengths[cand_idx])
            
            # Simple heuristic: compare max length or sum of lengths
            # Since some edges might be dropped, pt_L is a subset of gml_L
            # Let's count how many lengths match closely
            matches = 0
            for pl in pt_L:
                if len(gml_L) > 0:
                    min_diff = np.min(np.abs(gml_L - pl))
                    if min_diff < 0.1: # 10 cm tolerance
                        matches += 1
                        
            # We want a candidate that has good length overlap
            # Also factor in elevation distance
            dist = np.abs(elevation[i] - gml_elevation[cand_idx])
            score = dist - 1000 * matches # Prefer more matches
            
            if score < best_dist:
                best_dist = score
                best_match = cand_idx
                
        if best_match != -1:
            mapped_osmids[i] = osmids[best_match]
        else:
            unmatched += 1
            
    print(f"Unmatched nodes: {unmatched}")
    
    # Check uniqueness
    unique_osmids = len(np.unique(mapped_osmids))
    print(f"Unique mapped osmids: {unique_osmids} / 154902")
    
    if unique_osmids == 154902:
        print("Perfect matching found!")
        df = pd.DataFrame({
            'node_id': mapped_osmids,
            'node_index': np.arange(154902, dtype=np.int64)
        })
        out_path = Path("data/processed/graph/topology_nodeid_to_index_map.parquet")
        out_path.parent.mkdir(parents=True, exist_ok=True)
        df.to_parquet(out_path, index=False)
        print(f"Saved exact mapping to {out_path}")
    else:
        print("Warning: Matching is not 1-to-1.")
        
if __name__ == "__main__":
    reconstruct_node_map()
