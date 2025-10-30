const memoryCache = new Map();

export async function safeFetch(url, { cacheKey = url, timeoutMs = 12000, ...init } = {}) {
  if (memoryCache.has(cacheKey) && (!init.method || init.method === "GET")) {
    return memoryCache.get(cacheKey);
  }
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${res.statusText}: ${text || ""}`);
    }
    const data = await res.json();
    if (!init.method || init.method === "GET") memoryCache.set(cacheKey, data);
    return data;
  } finally {
    clearTimeout(id);
  }
}

export function clearCache(prefix) {
  if (!prefix) return memoryCache.clear();
  for (const k of memoryCache.keys()) if (k.startsWith(prefix)) memoryCache.delete(k);
}
