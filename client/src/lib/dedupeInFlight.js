const describe = (data) => {
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    return [...data.entries()].map(([k, v]) => (typeof v === "string" ? [k, v] : [k, v.name, v.size, v.lastModified]));
  }
  return data ?? null;
};

// While a write is pending, an identical one (same URL and body) shares its promise.
export function dedupeInFlight(method, send) {
  const pending = new Map();
  return (url, data) => {
    const key = JSON.stringify([method, url, describe(data)]);
    if (!pending.has(key)) {
      pending.set(key, Promise.resolve(send(url, data)).finally(() => pending.delete(key)));
    }
    return pending.get(key);
  };
}
