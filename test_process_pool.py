import concurrent.futures
import time
import os

def _build_graph_process():
    print("Process started")
    from gnn.edge_weights import update_graph_toxicity_from_streams
    from shared.redis_client import RedisStore
    store = RedisStore(
        host=os.environ.get("REDIS_HOST", "127.0.0.1"),
        port=int(os.environ.get("REDIS_PORT", 6379)),
        password=os.environ.get("REDIS_PASSWORD", None),
    )
    t0 = time.perf_counter()
    g = update_graph_toxicity_from_streams(store)
    print(f"Graph built in {time.perf_counter() - t0:.2f}s. Pickling...")
    return g

if __name__ == '__main__':
    pool = concurrent.futures.ProcessPoolExecutor(max_workers=1)
    t0 = time.perf_counter()
    print("Submitting...")
    future = pool.submit(_build_graph_process)
    g = future.result()
    print(f"Received graph of size {len(g.edges)} in {time.perf_counter() - t0:.2f}s total.")
    pool.shutdown()
