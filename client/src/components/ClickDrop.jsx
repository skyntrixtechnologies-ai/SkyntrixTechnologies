import { useEffect } from "react";
import { createSplash, DURATION, RADIUS } from "../lib/waterRipple";

const MAX_SPLASHES = 5; // rapid clicking replaces the oldest one

// Water-drop splash wherever the visitor clicks. Purely decorative.
export default function ClickDrop() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layer = document.createElement("div");
    layer.className = "water-click-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    let splashes = [];
    let frame = 0;

    const tick = (now) => {
      splashes = splashes.filter((splash) => {
        const t = Math.max(0, (now - splash.started) / 1000);
        if (t >= DURATION) {
          splash.canvas.remove();
          return false;
        }
        splash.draw(t);
        return true;
      });
      frame = splashes.length ? requestAnimationFrame(tick) : 0;
    };

    const onClick = (e) => {
      // detail is 0 for keyboard-triggered clicks, which have no pointer position.
      if (!e.detail || reducedMotion.matches) return;
      if (splashes.length >= MAX_SPLASHES) splashes.shift().canvas.remove();

      const splash = createSplash(window.devicePixelRatio);
      splash.started = performance.now();
      splash.canvas.style.left = `${e.clientX - RADIUS}px`;
      splash.canvas.style.top = `${e.clientY - RADIUS}px`;
      layer.appendChild(splash.canvas);
      splashes.push(splash);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Capture phase, so components that stop propagation still get a splash.
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      cancelAnimationFrame(frame);
      layer.remove();
    };
  }, []);

  return null;
}
