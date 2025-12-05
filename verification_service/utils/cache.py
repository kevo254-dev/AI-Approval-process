from functools import lru_cache

@lru_cache(maxsize=256)
def cache_lookup(key):
    return None

def cache_store(key, value):
    cache_lookup.cache_clear()  # clears for now, can expand to TTL logic
    cache_lookup(key)
    return True
