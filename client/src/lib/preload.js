// Data embedded in pre-rendered pages, so the first client render matches them.
export const preload = () => globalThis.__PRELOAD__ || {};
