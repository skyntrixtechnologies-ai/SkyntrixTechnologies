import { useCallback, useEffect, useState } from "react";

const PING_TIMEOUT_MS = 5000;

/**
 * Tracks the browser's connectivity. `retry` pings our own origin so the visitor
 * can recover even if the browser is slow to fire the "online" event.
 */
export function useOnlineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    setOnline(navigator.onLine);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const retry = useCallback(async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);
    try {
      // Any HTTP response means the network is reachable.
      await fetch(`/robots.txt?ping=${Date.now()}`, { method: "HEAD", cache: "no-store", signal: controller.signal });
      setOnline(true);
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }, []);

  return { online, retry };
}
