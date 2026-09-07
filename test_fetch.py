import osmnx as ox

date_str = "2026-04-29T11:47:16Z"
ox.settings.overpass_settings = f'[out:json][timeout:900][date:"{date_str}"]'
print(f"Fetching historical graph for Bangalore on {date_str}...", flush=True)

raw = ox.graph_from_place(
    "Bangalore, India",
    simplify=True,
    retain_all=False,
    network_type="drive",
)
print(f"Raw historical graph nodes: {len(raw.nodes)}", flush=True)
print(f"Raw historical graph edges: {len(raw.edges)}", flush=True)

projected = ox.projection.project_graph(raw, to_crs="EPSG:32643")
ox.save_graphml(projected, "data/graphs/historical_test.graphml")
print("Saved to data/graphs/historical_test.graphml")
