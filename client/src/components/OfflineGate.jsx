import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MotionConfig } from "framer-motion";
import OfflinePage from "../pages/Offline";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

/**
 * Covers the app with the "no internet" screen while offline. It is an overlay
 * rather than a route swap, so the current page (and any half-filled form) is
 * still there when the connection returns.
 */
export default function OfflineGate() {
  const { online, retry } = useOnlineStatus();

  useEffect(() => {
    if (online) return undefined;
    const root = document.getElementById("root");
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    root.inert = true;
    document.body.style.overflow = "hidden";
    return () => {
      root.inert = false;
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [online]);

  if (online) return null;

  return createPortal(
    <MotionConfig reducedMotion="user">
      <OfflinePage onRetry={retry} />
    </MotionConfig>,
    document.body
  );
}
