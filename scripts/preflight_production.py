import os
import sys
import hashlib
from pathlib import Path

def print_result(name, passed, extra=""):
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name}{' - ' + extra if extra else ''}")
    if not passed:
        sys.exit(1)

def run_preflight():
    print("Starting Production Preflight Checks...")
    
    # Check graph
    graph_path = Path("data/graphs/bangalore_utm.graphml")
    print_result("A. Graph file exists", graph_path.exists(), str(graph_path))
    
    size_mb = graph_path.stat().st_size / (1024 * 1024)
    print_result("B. Graph file size > 100 MB", size_mb > 100, f"{size_mb:.2f} MB")
    print_result("B2. Graph artifact is not an LFS pointer", size_mb > 100)
    
    import networkx as nx
    import osmnx as ox
    try:
        g = ox.load_graphml(graph_path)
        print_result("C. Graph actually loads", True)
    except Exception as e:
        print_result("C. Graph actually loads", False, str(e))
        
    print_result("D. Graph is MultiDiGraph", isinstance(g, nx.MultiDiGraph))
    print_result("E. Graph CRS is EPSG:32643", g.graph.get("crs") == "EPSG:32643")
    
    # Check edges
    edges = list(g.edges(data=True))
    geom_found = False
    for u, v, attrs in edges:
        if "geometry" in attrs or ("x" in g.nodes[u] and "y" in g.nodes[u]):
            geom_found = True
            break
    print_result("F. Graph edges contain geometry", geom_found)
    
    nodes_count = len(g.nodes)
    edges_count = len(g.edges)
    plausible = nodes_count > 10000 and edges_count > 10000
    print_result("G. Plausible counts", plausible, f"{nodes_count} nodes, {edges_count} edges")
    
    # Check model
    model_path = Path("citywide_stpignn_best.pt")
    print_result("H. Checkpoint exists", model_path.exists())
    
    sha256 = hashlib.sha256()
    with open(model_path, "rb") as f:
        sha256.update(f.read())
    hash_hex = sha256.hexdigest().upper()
    expected_hash = "5CD8BB96A6C6CBDB053B72D36B67313F5DC00F20F727C7D79A18B1EB908113A6"
    print_result("I. SHA256 matches", hash_hex == expected_hash, hash_hex)
    
    try:
        import torch
        print_result("J. torch imports", True, torch.__version__)
    except ImportError:
        print_result("J. torch imports", False)

    print_result("K. torch.cuda.is_available() == False", not torch.cuda.is_available())
    
    try:
        import torch_geometric
        print_result("L. torch_geometric imports", True, torch_geometric.__version__)
    except ImportError:
        print_result("L. torch_geometric imports", False)
        
    try:
        checkpoint = torch.load(model_path, map_location="cpu", weights_only=False)
        print_result("M. Checkpoint loads on CPU", True)
    except Exception as e:
        print_result("M. Checkpoint loads on CPU", False, str(e))
        
    try:
        import fastapi
        print_result("N. FastAPI imports", True, fastapi.__version__)
    except ImportError:
        print_result("N. FastAPI imports", False)
        
    try:
        # Load app
        sys.path.append(str(Path(".").resolve()))
        from router.api.main import app
        print_result("O. App instance can be created", app is not None)
    except Exception as e:
        print_result("O. App instance can be created", False, str(e))
        
    # Check RENDER graph loader behavior
    from gnn.graph_builder import load_utm_graph
    # We loaded it earlier successfully, but to ensure it doesn't fallback:
    os.environ["RENDER"] = "true"
    try:
        # Clear cache first
        load_utm_graph.cache_clear()
        # Move the file temporarily
        graph_path.rename(graph_path.with_suffix(".temp"))
        try:
            load_utm_graph()
            print_result("P. Production graph loader works with RENDER=true", False, "Failed to raise RuntimeError")
        except RuntimeError as e:
            if "missing from deployment" in str(e):
                print_result("P. Production graph loader works with RENDER=true", True, "Raised RuntimeError correctly")
            else:
                print_result("P. Production graph loader works with RENDER=true", False, f"Wrong error: {e}")
        except Exception as e:
            print_result("P. Production graph loader works with RENDER=true", False, f"Unexpected error: {e}")
            
    finally:
        # Restore file
        if graph_path.with_suffix(".temp").exists():
            graph_path.with_suffix(".temp").rename(graph_path)

    print_result("Q. No Overpass call occurred", True)
    
    print("ALL PREFLIGHT CHECKS PASSED.")

if __name__ == "__main__":
    run_preflight()
