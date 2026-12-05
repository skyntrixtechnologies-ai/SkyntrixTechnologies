import { useEffect } from "react";
import { createLensFilters } from "../lib/waterLens";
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

    const lensFilters = createLensFilters(); // null where refraction is unsupported
    let splashes = [];
    let frame = 0;

    const remove = (splash) => {
      splash.canvas.remove();
      splash.lens?.remove();
    };

    const tick = (now) => {
      splashes = splashes.filter((splash) => {
        const t = Math.max(0, (now - splash.started) / 1000);
        if (t >= DURATION) {
          remove(splash);
          return false;
        }
        splash.draw(t);
        if (splash.lens) splash.lens.style.backdropFilter = lensFilters.at(t);
        return true;
      });
      frame = splashes.length ? requestAnimationFrame(tick) : 0;
    };

    const onClick = (e) => {
      // detail is 0 for keyboard-triggered clicks, which have no pointer position.
      if (!e.detail || reducedMotion.matches) return;
      if (splashes.length >= MAX_SPLASHES) remove(splashes.shift());

      const splash = createSplash(window.devicePixelRatio);
      splash.started = performance.now();
      if (lensFilters) {
        splash.lens = document.createElement("div");
        splash.lens.className = "water-lens";
      }
      // The lens goes first so the highlights are drawn on top of the bent page.
      [splash.lens, splash.canvas].filter(Boolean).forEach((el) => {
        el.style.left = `${e.clientX - RADIUS}px`;
        el.style.top = `${e.clientY - RADIUS}px`;
        el.style.width = `${RADIUS * 2}px`;
        el.style.height = `${RADIUS * 2}px`;
        layer.appendChild(el);
      });
      splashes.push(splash);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Capture phase, so components that stop propagation still get a splash.
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      cancelAnimationFrame(frame);
      layer.remove();
      lensFilters?.destroy();
    };
  }, []);

  return null;
}
