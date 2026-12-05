// Refraction: bends the page underneath a ripple, the way real water would.
// Every animation frame has its own SVG displacement filter, built once and
// shared by all splashes, so playback only has to switch between them.
// SVG filters inside backdrop-filter only work in Chromium (Chrome, Edge);
// other browsers still get the lit ripple drawn by waterRipple.js.

import { DURATION, RADIUS, radialSlope } from "./waterRipple";

const SVG = "http://www.w3.org/2000/svg";
const SIZE = RADIUS * 2;
const MAP = 130; // displacement maps are half size; the waves are smooth enough
const FPS = 30;
const FRAMES = Math.ceil(DURATION * FPS);
const STRENGTH = 20; // px of bend between the two extremes of the map

const svgEl = (name, attrs) => {
  const el = document.createElementNS(SVG, name);
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  return el;
};

export function createLensFilters() {
  if (!window.chrome) return null;

  const svg = svgEl("svg", { width: 0, height: 0, "aria-hidden": "true" });
  svg.style.position = "absolute";
  document.body.appendChild(svg);

  const canvas = document.createElement("canvas");
  canvas.width = MAP;
  canvas.height = MAP;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(MAP, MAP);
  const step = 0.5;
  const profile = new Float32Array(Math.ceil(RADIUS / step) + 1);
  const ids = [];
  const prefix = `water-lens-${Math.random().toString(36).slice(2, 7)}`;

  const build = (frame) => {
    radialSlope(profile, step, frame / FPS);
    for (let y = 0; y < MAP; y += 1) {
      for (let x = 0; x < MAP; x += 1) {
        const dx = ((x + 0.5) / MAP) * SIZE - RADIUS;
        const dy = ((y + 0.5) / MAP) * SIZE - RADIUS;
        const r = Math.hypot(dx, dy);
        const slope = r < RADIUS ? profile[Math.min(profile.length - 1, Math.round(r / step))] : 0;
        const bend = Math.max(-1, Math.min(1, slope * 0.65)) * 127;
        const o = (y * MAP + x) * 4;
        // Red moves pixels sideways, green moves them vertically; 128 is still water.
        image.data[o] = 128 + (r ? (dx / r) * bend : 0);
        image.data[o + 1] = 128 + (r ? (dy / r) * bend : 0);
        image.data[o + 2] = 128;
        image.data[o + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);

    const id = `${prefix}-${frame}`;
    const box = { x: 0, y: 0, width: SIZE, height: SIZE };
    const filter = svgEl("filter", { id, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB", ...box });
    filter.append(
      svgEl("feImage", { href: canvas.toDataURL(), preserveAspectRatio: "none", result: "map", ...box }),
      svgEl("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: STRENGTH, xChannelSelector: "R", yChannelSelector: "G" })
    );
    svg.appendChild(filter);
    ids[frame] = id;
  };

  // Build the frames while the browser is idle so the first click is instant.
  const idle = window.requestIdleCallback || ((fn) => setTimeout(() => fn({ timeRemaining: () => 8 }), 50));
  let next = 0;
  let disposed = false;
  const warmUp = (deadline) => {
    while (!disposed && next < FRAMES && deadline.timeRemaining() > 4) {
      if (!ids[next]) build(next);
      next += 1;
    }
    if (!disposed && next < FRAMES) idle(warmUp);
  };
  idle(warmUp);

  return {
    // CSS value that bends the backdrop as the water looks at time t.
    at(t) {
      const frame = Math.min(FRAMES - 1, Math.floor(t * FPS));
      if (!ids[frame]) build(frame);
      return `url(#${ids[frame]})`;
    },
    destroy() {
      disposed = true;
      svg.remove();
    }
  };
}
