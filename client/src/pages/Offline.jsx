import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Phone, RefreshCw, WifiOff } from "lucide-react";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";
import { BRAND_GRADIENT_COLORS, BRAND_GRADIENT_STOPS } from "@/components/ui/brand-gradient";
import { SITE, telLink } from "../config/site";

// Everything on this screen must work without a network: no remote images and
// no Lottie (its file and WASM player are downloaded), only bundled SVG icons.
export default function OfflinePage({ onRetry }) {
  const reduceMotion = useReducedMotion();
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);
  const retryRef = useRef(null);

  useEffect(() => {
    // Deferred one frame so the portal is mounted and the app behind is inert.
    const frame = requestAnimationFrame(() => retryRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleRetry = async () => {
    setChecking(true);
    setFailed(false);
    const ok = await onRetry();
    if (!ok) {
      setFailed(true);
      setChecking(false);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="offline-title"
      aria-describedby="offline-text"
      className="fixed inset-0 z-[10000] overflow-y-auto bg-[#0D0917]"
    >
      <div className="relative flex min-h-full items-center justify-center overflow-hidden px-4 py-16 text-center">
        <AnimatedGradientBackground
          Breathing={!reduceMotion}
          gradientColors={BRAND_GRADIENT_COLORS}
          gradientStops={BRAND_GRADIENT_STOPS}
          topOffset={10}
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-10 flex max-w-lg flex-col items-center"
        >
          <div className="relative grid h-28 w-28 place-items-center">
            {!reduceMotion && <span className="absolute inset-0 animate-ping rounded-full bg-primary/25 [animation-duration:2.4s]" />}
            <span className="relative grid h-24 w-24 place-items-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md">
              <WifiOff className="h-10 w-10 text-white" aria-hidden="true" />
            </span>
          </div>

          <h1 id="offline-title" className="mt-14 font-display text-3xl font-bold text-white sm:text-5xl">
            No internet connection
          </h1>
          <p id="offline-text" className="mt-4 text-base text-white/75 sm:text-lg">
            You seem to be offline. Check your Wi-Fi or mobile data — we&apos;ll bring you back as soon as you reconnect.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              ref={retryRef}
              type="button"
              onClick={handleRetry}
              disabled={checking}
              className="btn-primary disabled:cursor-wait disabled:opacity-70"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} aria-hidden="true" />
              {checking ? "Checking…" : "Try Again"}
            </button>
            <a href={telLink()} className="btn-ghost !border-white/25 !text-white hover:!border-white/60">
              <Phone className="h-4 w-4" aria-hidden="true" /> {SITE.phone}
            </a>
          </div>

          <p role="status" className="mt-4 min-h-[1.5rem] text-sm text-white/70">
            {failed ? "Still offline. Please check your connection and try again." : ""}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
